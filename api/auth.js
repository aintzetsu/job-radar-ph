import crypto from 'node:crypto';
import {
  CHALLENGE_ID_RE,
  CODE_RE,
  EMAIL_RE,
  MAX_OTP_ATTEMPTS,
  OTP_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  OTP_WINDOW_LIMIT,
  SECURITY_CONFIG,
  SESSION_COOKIE_NAME,
  buildSessionCookieHeader,
  checkRateLimit,
  cleanPlainString,
  cleanSafeLabel,
  constantTimeHexEqual,
  ensureAccountSchema,
  generateOtpCode,
  getClientIpHash,
  getDatabaseUrl,
  getMailConfig,
  getSql,
  hashOtpCode,
  hashPassword,
  hashSessionToken,
  isAdminEmail,
  isPlainHttpInProduction,
  isSameOriginRequest,
  isSecureRequest,
  jsonResponse,
  maskEmail,
  parseCookies,
  readValidatedJsonBody,
  recordAuditLog,
  resolveAuthenticatedUser,
  safeErrorResponse,
  safeLogError,
  sendOtpEmail,
  validatePasswordStrength,
  verifyDomainAcceptsMail,
  verifyDummyPassword,
  verifyPassword,
} from '../lib/server/auth-core.js';

async function issueFreshSession(sql, request, userId) {
  const rawSessionToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(rawSessionToken);
  await sql`DELETE FROM jr_sessions WHERE expires_at < NOW()`;
  await sql`
    INSERT INTO jr_sessions (token_hash, user_id, expires_at)
    VALUES (${tokenHash}, ${userId}, NOW() + INTERVAL '30 days')
  `;
  return buildSessionCookieHeader(rawSessionToken, { secure: isSecureRequest(request) });
}

export async function GET(request, { sqlClient = null } = {}) {
  if (isPlainHttpInProduction(request)) {
    return safeErrorResponse('HTTPS is required.', 403);
  }
  const configured = {
    db: Boolean(getDatabaseUrl() || sqlClient),
    email: Boolean(getMailConfig()),
    serverAi: Boolean(process.env.GEMINI_API_KEY),
  };
  if (!configured.db) {
    return jsonResponse({ ok: true, configured, authenticated: false, user: null });
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);
    const user = await resolveAuthenticatedUser(request, sql, { touchPresence: true, forceTouch: true });
    let hasVaultAiKey = false;
    if (user) {
      const secRows = await sql`
        SELECT (encrypted_gemini_key <> '') AS has_key
        FROM jr_user_secrets
        WHERE user_id = ${user.id}
        LIMIT 1
      `.catch(() => []);
      hasVaultAiKey = Boolean(secRows?.[0]?.has_key);
    }
    return jsonResponse({
      ok: true,
      configured,
      authenticated: Boolean(user),
      lastSeenAt: user ? new Date().toISOString() : null,
      user: user
        ? {
            id: user.id,
            email: user.email,
            displayName: user.displayName,
            hasPassword: Boolean(user.hasPassword),
            hasAiKey: Boolean(hasVaultAiKey || configured.serverAi),
            isAdmin: Boolean(user.isAdmin),
          }
        : null,
    });
  } catch (error) {
    safeLogError('[api/auth GET]', error);
    return safeErrorResponse('Unable to check authentication status.', 500);
  }
}

export async function POST(
  request,
  { verifyDomain = verifyDomainAcceptsMail, mailer = sendOtpEmail, sqlClient = null } = {}
) {
  if (isPlainHttpInProduction(request)) {
    return safeErrorResponse('HTTPS is required.', 403);
  }
  if (!isSameOriginRequest(request)) {
    return safeErrorResponse('Cross-origin requests are not allowed.', 403);
  }

  const parsed = await readValidatedJsonBody(request, { maxBytes: SECURITY_CONFIG.maxJsonAuthBytes });
  if (!parsed.ok) {
    return safeErrorResponse(parsed.error, parsed.status);
  }
  const body = parsed.body;

  // Anti-bot honeypot trap: real humans never fill the hidden `website` field
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return safeErrorResponse('Automated submission blocked.', 400);
  }

  const action = cleanPlainString(body?.action, 40);
  const hasDb = Boolean(getDatabaseUrl() || sqlClient);
  const ipHash = getClientIpHash(request);

  if (action === 'logout') {
    if (hasDb) {
      try {
        const sql = sqlClient || getSql();
        await ensureAccountSchema(sql);
        const cookies = parseCookies(request.headers.get('cookie'));
        const rawToken = cookies[SESSION_COOKIE_NAME];
        if (rawToken) {
          await sql`DELETE FROM jr_sessions WHERE token_hash = ${hashSessionToken(rawToken)}`;
        }
      } catch (error) {
        safeLogError('[api/auth logout]', error);
      }
    }
    const clearHeader = buildSessionCookieHeader('', { maxAge: 0, secure: isSecureRequest(request) });
    return jsonResponse({ ok: true, authenticated: false, user: null }, 200, { 'Set-Cookie': clearHeader });
  }

  if (!hasDb) {
    return safeErrorResponse('Account database is not configured yet.', 503);
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);

    if (action === 'heartbeat') {
      const user = await resolveAuthenticatedUser(request, sql, { touchPresence: true, forceTouch: true });
      return jsonResponse({
        ok: true,
        authenticated: Boolean(user),
        lastSeenAt: user ? new Date().toISOString() : null,
      });
    }

    // ===== PROPER PASSWORD LOGIN (Scrypt-Hashed + Anti-Brute-Force Rate Limit + Timing Shield) =====
    if (action === 'login-password') {
      const email = cleanPlainString(body?.email, 254).toLowerCase();
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!email || !EMAIL_RE.test(email) || !password || password.length > 128) {
        return safeErrorResponse('Enter a valid email and password.', 400);
      }

      const ipGate = await checkRateLimit(sql, { key: `pwd_ip:${ipHash}`, limit: 12, windowSeconds: 900 });
      if (!ipGate.allowed) {
        return safeErrorResponse(
          `Too many sign-in attempts. Please wait ${ipGate.retryAfter}s before trying again.`,
          429,
          { retryAfter: ipGate.retryAfter },
          { 'Retry-After': String(ipGate.retryAfter) }
        );
      }
      const acctGate = await checkRateLimit(sql, { key: `pwd_acct:${email}`, limit: 8, windowSeconds: 900 });
      if (!acctGate.allowed) {
        return safeErrorResponse(
          `Too many failed attempts for this account. Try again in ${acctGate.retryAfter}s or use Gmail OTP.`,
          429,
          { retryAfter: acctGate.retryAfter },
          { 'Retry-After': String(acctGate.retryAfter) }
        );
      }

      const rows = await sql`
        SELECT id, email, display_name, password_hash
        FROM jr_users
        WHERE email = ${email}
        LIMIT 1
      `;
      const userRow = rows[0];
      if (!userRow || !userRow.password_hash) {
        verifyDummyPassword(password);
        return safeErrorResponse('Invalid email or password.', 401);
      }
      const valid = verifyPassword(password, userRow.password_hash);
      if (!valid) {
        await recordAuditLog(sql, { actorUserId: userRow.id, action: 'login-password-failed', targetId: userRow.id, ipHash });
        return safeErrorResponse('Invalid email or password.', 401);
      }

      await sql`UPDATE jr_users SET last_login_at = NOW() WHERE id = ${userRow.id}`;
      const sessionCookie = await issueFreshSession(sql, request, userRow.id);
      await recordAuditLog(sql, { actorUserId: userRow.id, action: 'login-password-ok', targetId: userRow.id, ipHash });

      return jsonResponse(
        {
          ok: true,
          authenticated: true,
          user: {
            id: userRow.id,
            email: userRow.email,
            displayName: userRow.display_name || email.split('@')[0],
            hasPassword: true,
            isAdmin: isAdminEmail(userRow.email),
          },
        },
        200,
        { 'Set-Cookie': sessionCookie }
      );
    }

    // ===== PROPER PASSWORD ACCOUNT REGISTRATION =====
    if (action === 'register-password') {
      const email = cleanPlainString(body?.email, 254).toLowerCase();
      const password = typeof body?.password === 'string' ? body.password : '';
      const rawName = cleanSafeLabel(body?.displayName || '', 60);

      if (!email || !EMAIL_RE.test(email)) {
        return safeErrorResponse('Enter a valid email or Gmail address.', 400);
      }
      const pwCheck = validatePasswordStrength(password);
      if (!pwCheck.ok) {
        return safeErrorResponse(pwCheck.error, 400);
      }

      const ipGate = await checkRateLimit(sql, { key: `reg_ip:${ipHash}`, limit: 6, windowSeconds: 900 });
      if (!ipGate.allowed) {
        return safeErrorResponse(
          `Too many registration attempts. Please wait ${ipGate.retryAfter}s.`,
          429,
          { retryAfter: ipGate.retryAfter },
          { 'Retry-After': String(ipGate.retryAfter) }
        );
      }

      const domain = email.split('@')[1];
      const domainCheck = await verifyDomain(domain);
      if (!domainCheck.valid) {
        return safeErrorResponse('This email domain cannot receive mail or uses a disposable provider.', 400);
      }

      const existingRows = await sql`
        SELECT id, password_hash
        FROM jr_users
        WHERE email = ${email}
        LIMIT 1
      `;
      if (existingRows.length) {
        // Never allow unauthenticated password takeover of an existing account!
        return safeErrorResponse(
          existingRows[0].password_hash
            ? 'An account with this email already exists. Sign in with your password or Gmail OTP.'
            : 'This email is already registered via Gmail OTP. Sign in with a 6-digit OTP first, then set a password in your Account profile.',
          409
        );
      }

      const userId = `usr_${crypto.randomUUID()}`;
      const displayName = rawName.length >= 2 ? rawName : email.split('@')[0].slice(0, 40);
      const passwordHash = hashPassword(password);

      const inserted = await sql`
        INSERT INTO jr_users (id, email, display_name, password_hash, last_login_at)
        VALUES (${userId}, ${email}, ${displayName}, ${passwordHash}, NOW())
        RETURNING id, email, display_name
      `;
      const userRow = inserted[0];
      const sessionCookie = await issueFreshSession(sql, request, userRow.id);
      await recordAuditLog(sql, { actorUserId: userRow.id, action: 'register-password', targetId: userRow.id, ipHash });

      return jsonResponse(
        {
          ok: true,
          authenticated: true,
          user: {
            id: userRow.id,
            email: userRow.email,
            displayName: userRow.display_name || displayName,
            hasPassword: true,
            isAdmin: isAdminEmail(userRow.email),
          },
        },
        200,
        { 'Set-Cookie': sessionCookie }
      );
    }

    // ===== AUTHENTICATED SET / CHANGE PASSWORD (WITH SESSION REVOCATION) =====
    if (action === 'set-password') {
      const user = await resolveAuthenticatedUser(request, sql);
      if (!user) {
        return safeErrorResponse('Sign in required.', 401);
      }
      const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
      const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
      const pwCheck = validatePasswordStrength(newPassword);
      if (!pwCheck.ok) {
        return safeErrorResponse(pwCheck.error, 400);
      }

      const rows = await sql`SELECT password_hash FROM jr_users WHERE id = ${user.id} LIMIT 1`;
      const existingHash = rows[0]?.password_hash || null;
      if (existingHash) {
        if (!currentPassword || !verifyPassword(currentPassword, existingHash)) {
          return safeErrorResponse('Current password is incorrect.', 401);
        }
      }

      const nextHash = hashPassword(newPassword);
      await sql`UPDATE jr_users SET password_hash = ${nextHash} WHERE id = ${user.id}`;
      // Revoke all other sessions on password change to protect against stolen tokens
      await sql`DELETE FROM jr_sessions WHERE user_id = ${user.id} AND token_hash <> ${user.tokenHash}`;
      await recordAuditLog(sql, { actorUserId: user.id, action: 'set-password', targetId: user.id, ipHash });

      return jsonResponse({
        ok: true,
        hasPassword: true,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          hasPassword: true,
          isAdmin: Boolean(user.isAdmin),
        },
      });
    }

    // ===== GMAIL 6-DIGIT OTP REQUEST (IP + EMAIL ANTI-SPAM RATE LIMITS) =====
    if (action === 'request-otp') {
      const hasEmail = Boolean(getMailConfig() || mailer !== sendOtpEmail);
      if (!hasEmail) {
        return safeErrorResponse('Gmail OTP delivery is not configured on the server yet.', 503);
      }

      const email = cleanPlainString(body?.email, 254).toLowerCase();
      if (!email || !EMAIL_RE.test(email)) {
        return safeErrorResponse('Enter a valid email or Gmail address.', 400);
      }

      const ipGate = await checkRateLimit(sql, { key: `otp_req_ip:${ipHash}`, limit: 10, windowSeconds: 900 });
      if (!ipGate.allowed) {
        return safeErrorResponse(
          `Too many verification requests from this network. Please wait ${ipGate.retryAfter}s.`,
          429,
          { retryAfter: ipGate.retryAfter },
          { 'Retry-After': String(ipGate.retryAfter) }
        );
      }

      const domain = email.split('@')[1];
      const domainCheck = await verifyDomain(domain);
      if (!domainCheck.valid) {
        return safeErrorResponse('This email domain cannot receive mail or uses a disposable provider.', 400);
      }

      const recentRows = await sql`
        SELECT
          COUNT(*)::int AS total_recent,
          MAX(EXTRACT(EPOCH FROM (NOW() - created_at))) AS latest_age_seconds
        FROM jr_otp_challenges
        WHERE email = ${email}
          AND created_at > NOW() - INTERVAL '15 minutes'
      `;
      const totalRecent = Number(recentRows[0]?.total_recent || 0);
      const latestAge = recentRows[0]?.latest_age_seconds == null ? Infinity : Number(recentRows[0].latest_age_seconds);

      if (latestAge < OTP_COOLDOWN_SECONDS) {
        const waitSec = Math.max(1, Math.ceil(OTP_COOLDOWN_SECONDS - latestAge));
        return safeErrorResponse(
          `Please wait ${waitSec}s before requesting another verification code.`,
          429,
          { retryAfter: waitSec },
          { 'Retry-After': String(waitSec) }
        );
      }
      if (totalRecent >= OTP_WINDOW_LIMIT) {
        return safeErrorResponse('Too many OTP requests for this email. Please try again in a few minutes.', 429);
      }

      const challengeId = `otp_${crypto.randomBytes(16).toString('hex')}`;
      const code = generateOtpCode();
      const salt = crypto.randomBytes(16).toString('hex');
      const codeHash = hashOtpCode(code, salt);

      await sql`DELETE FROM jr_otp_challenges WHERE expires_at < NOW() - INTERVAL '1 day'`;
      await sql`
        INSERT INTO jr_otp_challenges (id, email, code_salt, code_hash, expires_at)
        VALUES (${challengeId}, ${email}, ${salt}, ${codeHash}, NOW() + INTERVAL '10 minutes')
      `;

      try {
        await mailer({ to: email, code });
      } catch (error) {
        await sql`DELETE FROM jr_otp_challenges WHERE id = ${challengeId}`.catch(() => {});
        safeLogError('[api/auth sendOtpEmail]', error);
        return safeErrorResponse('Failed to send verification email. Please try again shortly.', 502);
      }

      return jsonResponse({
        ok: true,
        challengeId,
        maskedEmail: maskEmail(email),
        expiresInSeconds: OTP_TTL_SECONDS,
        cooldownSeconds: OTP_COOLDOWN_SECONDS,
      });
    }

    // ===== GMAIL 6-DIGIT OTP VERIFICATION =====
    if (action === 'verify-otp') {
      const ipGate = await checkRateLimit(sql, { key: `otp_ver_ip:${ipHash}`, limit: 15, windowSeconds: 900 });
      if (!ipGate.allowed) {
        return safeErrorResponse(
          `Too many verification attempts. Please wait ${ipGate.retryAfter}s.`,
          429,
          { retryAfter: ipGate.retryAfter },
          { 'Retry-After': String(ipGate.retryAfter) }
        );
      }

      const challengeId = cleanPlainString(body?.challengeId, 80);
      const code = cleanPlainString(body?.code, 20).replace(/\s+/g, '');

      if (!CHALLENGE_ID_RE.test(challengeId)) {
        return safeErrorResponse('Invalid or missing OTP challenge.', 400);
      }
      if (!CODE_RE.test(code)) {
        return safeErrorResponse('Enter the 6-digit verification code sent to your inbox.', 400);
      }

      const challengeRows = await sql`
        SELECT id, email, code_salt, code_hash, attempts
        FROM jr_otp_challenges
        WHERE id = ${challengeId}
          AND used_at IS NULL
          AND expires_at > NOW()
        LIMIT 1
      `;
      const challenge = challengeRows[0];
      if (!challenge) {
        return safeErrorResponse('Verification code expired or invalid. Request a new code.', 400);
      }
      if (Number(challenge.attempts) >= MAX_OTP_ATTEMPTS) {
        return safeErrorResponse('Too many incorrect attempts. Request a new code.', 429);
      }

      const candidateHash = hashOtpCode(code, challenge.code_salt);
      if (!constantTimeHexEqual(challenge.code_hash, candidateHash)) {
        const nextAttempts = Number(challenge.attempts) + 1;
        await sql`UPDATE jr_otp_challenges SET attempts = ${nextAttempts} WHERE id = ${challenge.id}`;
        const remaining = Math.max(0, MAX_OTP_ATTEMPTS - nextAttempts);
        return safeErrorResponse(
          remaining
            ? `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
            : 'Too many incorrect attempts. Request a new code.',
          400
        );
      }

      const consumed = await sql`
        UPDATE jr_otp_challenges
        SET used_at = NOW()
        WHERE id = ${challenge.id} AND used_at IS NULL
        RETURNING id
      `;
      if (!consumed.length) {
        return safeErrorResponse('Verification code already used. Request a new code.', 400);
      }

      const userId = `usr_${crypto.randomUUID()}`;
      const defaultName = challenge.email.split('@')[0].slice(0, 40);
      const userRows = await sql`
        INSERT INTO jr_users (id, email, display_name, last_login_at)
        VALUES (${userId}, ${challenge.email}, ${defaultName}, NOW())
        ON CONFLICT (email) DO UPDATE
        SET last_login_at = NOW(),
            display_name = CASE WHEN jr_users.display_name = '' THEN EXCLUDED.display_name ELSE jr_users.display_name END
        RETURNING id, email, display_name, (password_hash IS NOT NULL) AS has_password
      `;
      const userRow = userRows[0];
      const sessionCookie = await issueFreshSession(sql, request, userRow.id);
      await recordAuditLog(sql, { actorUserId: userRow.id, action: 'verify-otp', targetId: userRow.id, ipHash });

      return jsonResponse(
        {
          ok: true,
          authenticated: true,
          user: {
            id: userRow.id,
            email: userRow.email,
            displayName: userRow.display_name || defaultName,
            hasPassword: Boolean(userRow.has_password),
            isAdmin: isAdminEmail(userRow.email),
          },
        },
        200,
        { 'Set-Cookie': sessionCookie }
      );
    }

    if (action === 'update-profile') {
      const user = await resolveAuthenticatedUser(request, sql);
      if (!user) {
        return safeErrorResponse('Sign in required.', 401);
      }
      const displayName = cleanSafeLabel(body?.displayName, 60);
      if (displayName.length < 2) {
        return safeErrorResponse('Display name must be at least 2 characters.', 400);
      }
      await sql`UPDATE jr_users SET display_name = ${displayName} WHERE id = ${user.id}`;
      return jsonResponse({
        ok: true,
        user: {
          id: user.id,
          email: user.email,
          displayName,
          hasPassword: Boolean(user.hasPassword),
          isAdmin: Boolean(user.isAdmin),
        },
      });
    }

    return safeErrorResponse('Unsupported auth action.', 400);
  } catch (error) {
    safeLogError('[api/auth POST]', error);
    return safeErrorResponse('Authentication service error.', 500);
  }
}
