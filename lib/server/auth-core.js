import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import { neon } from '@neondatabase/serverless';
import nodemailer from 'nodemailer';
import { HUNTER_CLASSES, normalizeStatAlloc } from '../../gamify.js';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const CHALLENGE_ID_RE = /^otp_[a-f0-9]{16,64}$/;
export const CODE_RE = /^\d{6}$/;
export const SESSION_COOKIE_NAME = 'jr_session';
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_COOLDOWN_SECONDS = 45;
export const OTP_WINDOW_LIMIT = 5;
export const MAX_OTP_ATTEMPTS = 5;
export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

export const SECURITY_CONFIG = Object.freeze({
  debug: false,
  enforceHttpsInProd: true,
  maxJsonAuthBytes: 16 * 1024,
  maxJsonAdminBytes: 32 * 1024,
  maxJsonPolishBytes: 64 * 1024,
  maxJsonSyncBytes: 512 * 1024,
});

export const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  Pragma: 'no-cache',
  'X-Content-Type-Options': 'nosniff',
};

const ALLOWED_STATUSES = new Set(['Saved', 'Applied', 'Interviewing', 'Offer', 'Closed']);

const COMMON_WEAK_PASSWORDS = new Set([
  'password123',
  'password1234',
  '1234567890',
  '12345678901',
  'qwerty12345',
  'qwertyuiop1',
  'iloveyou123',
  'admin12345',
  'letmein1234',
  'welcome1234',
  'gatework123',
  'sololeveling1',
]);

const BLOCKED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'invalid',
  'localhost',
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  'guerrillamail.com',
  'guerrillamail.net',
  'yopmail.com',
  '10minutemail.com',
  'sharklasers.com',
  'trashmail.com',
  'throwawaymail.com',
  'dispostable.com',
  'fakeinbox.com',
  'getnada.com',
  'maildrop.cc',
]);

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };
const SCRYPT_KEYLEN = 64;
const DUMMY_PASSWORD_HASH = (() => {
  const salt = '0123456789abcdef0123456789abcdef';
  const derived = crypto.scryptSync('dummy-timing-shield-password-01!', salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return `scrypt$16384$8$1$${salt}$${derived}`;
})();

const memoryRateBuckets = new Map();
let schemaPromise = null;

/** Debug mode is permanently disabled in production & API responses. */
export function isDebugMode() {
  return false;
}

/** Redact credentials, connection URIs, API keys, bearer tokens, cookies & emails before logging. */
export function redactSensitiveText(input) {
  return String(input ?? '')
    .replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, 'postgresql://[REDACTED]')
    .replace(/\bAIza[A-Za-z0-9_-]{16,}\b/g, 'AIza[REDACTED]')
    .replace(/\bAQ\.[A-Za-z0-9._-]{16,}\b/g, 'AQ.[REDACTED]')
    .replace(/\bre_[A-Za-z0-9_]{12,}\b/g, 're_[REDACTED]')
    .replace(/\bsk-[A-Za-z0-9_-]{16,}\b/g, 'sk-[REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [REDACTED]')
    .replace(/jr_session=[^;\s]+/gi, 'jr_session=[REDACTED]')
    .slice(0, 320);
}

/** Log server errors safely without dumping stack objects, env secrets, or SQL parameters. */
export function safeLogError(tag, error) {
  const code = error?.code ? ` (${String(error.code).slice(0, 40)})` : '';
  const msg = redactSensitiveText(error?.message || 'Unexpected error');
  console.error(`${tag}${code}: ${msg}`);
}

/** Build a hardened no-store JSON response (never exposing debug/stack fields). */
export function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return Response.json(payload, {
    status,
    headers: { ...NO_STORE_HEADERS, ...extraHeaders },
  });
}

/** Return a sanitized public error response that hides internal server/DB details. */
export function safeErrorResponse(publicMessage = 'Request could not be completed.', status = 500, extra = {}, headers = {}) {
  return jsonResponse({ ok: false, error: String(publicMessage), ...extra }, status, headers);
}

/** Strip dangerous ASCII control characters & null bytes from user-supplied text. */
export function cleanPlainString(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/** Strip HTML angle brackets & control chars from single-line names/labels/handles. */
export function cleanSafeLabel(value, maxLength = 80) {
  return cleanPlainString(value, maxLength * 2)
    .replace(/[<>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Recursively strip prototype-pollution keys (__proto__, constructor, prototype) from parsed JSON. */
export function stripDangerousKeys(obj, depth = 0) {
  if (depth > 12 || !obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => stripDangerousKeys(item, depth + 1));
  }
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    clean[k] = stripDangerousKeys(v, depth + 1);
  }
  return clean;
}

/** Read and validate a JSON request body with strict byte-size & Content-Type checks. */
export async function readValidatedJsonBody(request, { maxBytes = SECURITY_CONFIG.maxJsonAuthBytes } = {}) {
  const ct = String(request.headers.get('content-type') || '').toLowerCase();
  if (ct && !ct.includes('application/json')) {
    return { ok: false, status: 415, error: 'Content-Type must be application/json.' };
  }
  const declaredLen = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declaredLen) && declaredLen > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }
  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Invalid request payload.' };
  }
  if (Buffer.byteLength(rawText, 'utf8') > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }
  if (!rawText.trim()) {
    return { ok: false, status: 400, error: 'Invalid JSON payload.' };
  }
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'JSON payload must be an object.' };
    }
    return { ok: true, body: stripDangerousKeys(parsed) };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON payload.' };
  }
}

/** Resolve active Postgres connection URL with enforced SSL/TLS on remote hosts. */
export function getDatabaseUrl() {
  const raw = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  if (!raw) return '';
  if (!/(?:localhost|127\.0\.0\.1)/i.test(raw) && !/[?&]sslmode=/i.test(raw)) {
    return `${raw}${raw.includes('?') ? '&' : '?'}sslmode=require`;
  }
  return raw;
}

/** Return normalized set of server-configured admin emails from ADMIN_EMAILS env var (fail-closed when unset). */
export function getAdminEmails(raw = process.env.ADMIN_EMAILS || '') {
  return new Set(
    String(raw || '')
      .split(/[\s,;]+/)
      .map(v => v.trim().toLowerCase())
      .filter(v => v && EMAIL_RE.test(v))
  );
}

/** Check whether an email address holds server-verified Admin privileges. */
export function isAdminEmail(email, raw = process.env.ADMIN_EMAILS || '') {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return false;
  return getAdminEmails(raw).has(clean);
}

/** Resolve email delivery configuration from environment variables. */
export function getMailConfig() {
  if (process.env.RESEND_API_KEY) {
    return { provider: 'resend' };
  }
  const user = process.env.SMTP_USER || process.env.GMAIL_USER || '';
  const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '';
  if (user && pass) {
    return { provider: 'smtp', user, pass };
  }
  return null;
}

/** Return Neon SQL tagged-template client (parameterized queries only). */
export function getSql() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new Error('DATABASE_NOT_CONFIGURED');
  }
  return neon(connectionString);
}

/** Idempotently create & harden GATEWORK auth, secrets vault, rate-limit, audit & daily backup tables in Postgres. */
export async function ensureAccountSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS jr_users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          display_name TEXT NOT NULL DEFAULT '',
          password_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE jr_users ADD COLUMN IF NOT EXISTS password_hash TEXT`;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_otp_challenges (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          code_salt TEXT NOT NULL,
          code_hash TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES jr_users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_user_state (
          user_id TEXT PRIMARY KEY REFERENCES jr_users(id) ON DELETE CASCADE,
          resume_text TEXT NOT NULL DEFAULT '',
          applications JSONB NOT NULL DEFAULT '[]'::jsonb,
          filters JSONB NOT NULL DEFAULT '{}'::jsonb,
          theme TEXT NOT NULL DEFAULT 'dark',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_user_secrets (
          user_id TEXT PRIMARY KEY REFERENCES jr_users(id) ON DELETE CASCADE,
          encrypted_gemini_key TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_rate_limits (
          bucket_key TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_audit_logs (
          id TEXT PRIMARY KEY,
          actor_user_id TEXT,
          action TEXT NOT NULL,
          target_id TEXT,
          ip_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS jr_daily_backups (
          backup_date TEXT PRIMARY KEY,
          execution_id TEXT NOT NULL,
          row_counts JSONB NOT NULL DEFAULT '{}'::jsonb,
          sha256_checksum TEXT NOT NULL,
          encrypted_payload TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch(error => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

export function resetSchemaCacheForTests() {
  schemaPromise = null;
  memoryRateBuckets.clear();
}

/** Derive 32-byte AES-256-GCM key using HKDF-SHA256 from server secret material. */
function deriveAesKey(purpose = 'vault') {
  const master =
    process.env.ENCRYPTION_KEY ||
    process.env.SESSION_SECRET ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    'gatework-dev-local-only-secret-key';
  return Buffer.from(crypto.hkdfSync('sha256', master, 'gatework-aes-256-gcm-v1', purpose, 32));
}

/** Encrypt sensitive strings (API keys, daily DB backups) at rest using AES-256-GCM. */
export function encryptSecretValue(plaintext, purpose = 'vault') {
  const raw = String(plaintext ?? '');
  if (!raw) return '';
  const key = deriveAesKey(purpose);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(raw, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

/** Decrypt an AES-256-GCM value; returns '' on tamper or key mismatch. */
export function decryptSecretValue(packed, purpose = 'vault') {
  const str = String(packed ?? '');
  if (!str.startsWith('enc:v1:')) return '';
  const parts = str.split(':');
  if (parts.length !== 5) return '';
  try {
    const iv = Buffer.from(parts[2], 'hex');
    const tag = Buffer.from(parts[3], 'hex');
    const data = Buffer.from(parts[4], 'hex');
    if (iv.length !== 12 || tag.length !== 16) return '';
    const key = deriveAesKey(purpose);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}

/** Validate strong password requirements (10-128 chars, letter + number/symbol, non-common). */
export function validatePasswordStrength(password) {
  if (typeof password !== 'string') {
    return { ok: false, error: `Password must be ${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} characters.` };
  }
  if (/[\x00-\x1F\x7F]/.test(password)) {
    return { ok: false, error: 'Password contains invalid control characters.' };
  }
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return { ok: false, error: `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.` };
  }
  if (!/[A-Za-z]/.test(password) || !/[\d\W_]/.test(password)) {
    return { ok: false, error: 'Password must include at least one letter and one number or symbol.' };
  }
  if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase())) {
    return { ok: false, error: 'Choose a stronger, less common password.' };
  }
  return { ok: true };
}

/** Hash a user password using scrypt (N=16384, r=8, p=1, 64-byte output) + unique 16-byte random salt. */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN, SCRYPT_PARAMS).toString('hex');
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived}`;
}

/** Verify a candidate password against a stored scrypt hash in constant time. */
export function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string' || !storedHash.startsWith('scrypt$')) {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 6) return false;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = parts[4];
  const expectedHex = parts[5];
  if (!N || !r || !p || !salt || !expectedHex || N > 65536) return false;
  try {
    const candidateHex = crypto
      .scryptSync(password, salt, expectedHex.length / 2, { N, r, p, maxmem: 64 * 1024 * 1024 })
      .toString('hex');
    return constantTimeHexEqual(expectedHex, candidateHex);
  } catch {
    return false;
  }
}

/** Execute dummy scrypt verification to prevent timing user-enumeration on unknown accounts. */
export function verifyDummyPassword(password = 'invalid') {
  verifyPassword(String(password || 'invalid').slice(0, 128), DUMMY_PASSWORD_HASH);
  return false;
}

/** Mask an email address for UI confirmation (e.g. "ed***@gmail.com"). */
export function maskEmail(email) {
  const [local = '', domain = ''] = String(email).split('@');
  if (!local || !domain) return email;
  const shown = local.length <= 2 ? local[0] : `${local.slice(0, 2)}***`;
  return `${shown}@${domain}`;
}

/** Mask an API key for UI confirmation without revealing the secret (e.g. "AIza••••••9Q"). */
export function maskApiKey(key) {
  const clean = String(key || '').trim();
  if (clean.length < 10) return '';
  return `${clean.slice(0, 4)}••••••••${clean.slice(-2)}`;
}

/** Generate a 6-digit numeric OTP using crypto.randomInt. */
export function generateOtpCode() {
  return crypto.randomInt(0, 1000000).toString().padStart(6, '0');
}

/** Hash an OTP code with a per-challenge salt using scrypt. */
export function hashOtpCode(code, salt) {
  return crypto.scryptSync(code, salt, 32).toString('hex');
}

/** Constant-time equality comparison for hex hashes. */
export function constantTimeHexEqual(expectedHex, candidateHex) {
  const a = Buffer.from(String(expectedHex || ''), 'hex');
  const b = Buffer.from(String(candidateHex || ''), 'hex');
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Derive peppered HMAC digest of a raw session token so raw tokens never touch storage. */
export function hashSessionToken(rawToken, secret = process.env.SESSION_SECRET || getDatabaseUrl() || 'job-radar-ph-dev') {
  return crypto.createHmac('sha256', secret).update(String(rawToken || '')).digest('hex');
}

/** Derive privacy-safe HMAC hash of client IP for rate-limiting & security audit logs. */
export function getClientIpHash(request) {
  const xff = request.headers.get('x-forwarded-for') || '';
  const rawIp = (request.headers.get('x-real-ip') || xff.split(',')[0] || 'local').trim();
  const secret = process.env.SESSION_SECRET || getDatabaseUrl() || 'gatework-rate-ip';
  return crypto.createHmac('sha256', secret).update(rawIp).digest('hex').slice(0, 24);
}

/** Sliding-window anti-bot rate limiter backed by in-memory burst shield + Postgres jr_rate_limits. */
export async function checkRateLimit(sql, { key, limit = 10, windowSeconds = 900 } = {}) {
  const bucket = String(key || 'global').slice(0, 120);
  const now = Date.now();
  const cutoff = now - windowSeconds * 1000;
  const localHits = (memoryRateBuckets.get(bucket) || []).filter(ts => ts > cutoff);
  if (localHits.length >= limit) {
    const oldest = localHits[0] || now;
    const retryAfter = Math.max(1, Math.ceil((oldest + windowSeconds * 1000 - now) / 1000));
    return { allowed: false, retryAfter };
  }
  localHits.push(now);
  memoryRateBuckets.set(bucket, localHits);

  if (sql) {
    try {
      const countRows = await sql`
        SELECT COUNT(*)::int AS total_hits
        FROM jr_rate_limits
        WHERE bucket_key = ${bucket}
          AND created_at > NOW() - (${windowSeconds} * INTERVAL '1 second')
      `;
      const dbHits = Number(countRows?.[0]?.total_hits || 0);
      if (dbHits >= limit) {
        return { allowed: false, retryAfter: Math.min(windowSeconds, 60) };
      }
      await sql`INSERT INTO jr_rate_limits (bucket_key) VALUES (${bucket})`;
      if (Math.random() < 0.05) {
        await sql`DELETE FROM jr_rate_limits WHERE created_at < NOW() - INTERVAL '2 days'`.catch(() => {});
      }
    } catch {
      // In-memory rate bucket remains active if mock/minimal test stub omits jr_rate_limits.
    }
  }
  return { allowed: true, retryAfter: 0 };
}

/** Record immutable security & admin audit event without storing PII or secrets. */
export async function recordAuditLog(sql, { actorUserId = '', action = '', targetId = '', ipHash = '' } = {}) {
  if (!sql || !action) return;
  try {
    const id = `aud_${crypto.randomBytes(12).toString('hex')}`;
    await sql`
      INSERT INTO jr_audit_logs (id, actor_user_id, action, target_id, ip_hash)
      VALUES (${id}, ${String(actorUserId || '').slice(0, 80)}, ${String(action).slice(0, 64)}, ${String(targetId || '').slice(0, 80)}, ${String(ipHash || '').slice(0, 32)})
    `;
  } catch {
    // Non-fatal on minimal mock SQL stubs.
  }
}

/** Execute AES-256-GCM encrypted daily database backup snapshot into jr_daily_backups (retains rolling 30 days). */
export async function runEncryptedDailyBackup(sql, { executionId = '' } = {}) {
  await ensureAccountSchema(sql);
  const backupDate = new Date().toISOString().slice(0, 10);
  const execId = cleanPlainString(executionId || `manual_${Date.now()}`, 80);

  const [usersRows, stateRows, metaRows] = await Promise.all([
    sql`SELECT id, email, display_name, created_at, last_login_at, (password_hash IS NOT NULL) AS has_password FROM jr_users ORDER BY created_at ASC`,
    sql`SELECT user_id, resume_text, applications, filters, theme, updated_at FROM jr_user_state ORDER BY user_id ASC`,
    sql`SELECT meta_key, meta_value, updated_at FROM jr_system_meta`.catch(() => []),
  ]);

  const snapshot = {
    schemaVersion: 2,
    backupDate,
    executionId: execId,
    capturedAt: new Date().toISOString(),
    users: usersRows,
    userStates: stateRows,
    systemMeta: metaRows,
  };
  const jsonPayload = JSON.stringify(snapshot);
  const sha256Checksum = crypto.createHash('sha256').update(jsonPayload, 'utf8').digest('hex');
  const encryptedPayload = encryptSecretValue(jsonPayload, 'daily-backup');
  const rowCounts = {
    users: usersRows.length,
    userStates: stateRows.length,
    systemMeta: metaRows.length,
    bytes: Buffer.byteLength(jsonPayload, 'utf8'),
  };

  await sql`
    INSERT INTO jr_daily_backups (backup_date, execution_id, row_counts, sha256_checksum, encrypted_payload, created_at)
    VALUES (${backupDate}, ${execId}, ${JSON.stringify(rowCounts)}::jsonb, ${sha256Checksum}, ${encryptedPayload}, NOW())
    ON CONFLICT (backup_date) DO UPDATE
    SET execution_id = EXCLUDED.execution_id,
        row_counts = EXCLUDED.row_counts,
        sha256_checksum = EXCLUDED.sha256_checksum,
        encrypted_payload = EXCLUDED.encrypted_payload,
        created_at = NOW()
  `;
  await sql`DELETE FROM jr_daily_backups WHERE created_at < NOW() - INTERVAL '30 days'`.catch(() => {});

  return {
    backupDate,
    executionId: execId,
    sha256Checksum,
    rowCounts,
  };
}

/** Parse Cookie header into a key/value map. */
export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const rawVal = part.slice(eq + 1).trim();
    try {
      out[key] = decodeURIComponent(rawVal);
    } catch {
      out[key] = rawVal;
    }
  }
  return out;
}

/** Detect whether the incoming request arrived over HTTPS. */
export function isSecureRequest(request) {
  if (process.env.VERCEL_ENV === 'production') return true;
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  return String(request.url || '').startsWith('https://');
}

/** Block insecure plaintext HTTP requests in production environments. */
export function isPlainHttpInProduction(request) {
  if (!SECURITY_CONFIG.enforceHttpsInProd) return false;
  if (process.env.VERCEL_ENV !== 'production' && process.env.NODE_ENV !== 'production') return false;
  const proto = (request.headers.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  if (proto === 'http') return true;
  const url = String(request.url || '');
  if (url.startsWith('http://') && !/^http:\/\/(?:localhost|127\.0\.0\.1)(?::|\/|$)/i.test(url)) {
    return true;
  }
  return false;
}

/** Format hardened Set-Cookie header value for establishing or clearing a session. */
export function buildSessionCookieHeader(value, { maxAge = SESSION_TTL_SECONDS, secure = true } = {}) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Priority=High',
    `Max-Age=${Math.max(0, Math.floor(maxAge))}`,
  ];
  if (secure || process.env.VERCEL_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

/** Enforce same-origin (Origin, Referer & Sec-Fetch-Site) on state-changing requests. */
export function isSameOriginRequest(request) {
  const secFetchSite = (request.headers.get('sec-fetch-site') || '').trim().toLowerCase();
  if (secFetchSite === 'cross-site') return false;

  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(',')[0].trim();
  const origin = request.headers.get('origin');
  if (origin) {
    if (!host) return true;
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get('referer');
  if (referer && host) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  return true;
}

function withTimeout(promise, ms = 4000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('DNS lookup timeout')), ms)),
  ]);
}

/** Validate that a target email domain is not disposable and can receive mail. */
export async function verifyDomainAcceptsMail(domain, resolver = dns) {
  const cleanDomain = String(domain || '').trim().toLowerCase();
  if (!cleanDomain || cleanDomain.includes('..') || BLOCKED_EMAIL_DOMAINS.has(cleanDomain)) {
    return { valid: false, reason: 'disposable_or_blocked' };
  }
  if (cleanDomain === 'gmail.com' || cleanDomain === 'googlemail.com') {
    return { valid: true, via: 'known_provider' };
  }
  try {
    const mxRecords = await withTimeout(resolver.resolveMx(cleanDomain));
    const activeMx = Array.isArray(mxRecords) ? mxRecords.filter(r => r && r.exchange && r.exchange !== '.') : [];
    if (activeMx.length > 0) return { valid: true, via: 'mx' };
    return { valid: false, reason: 'no_mx' };
  } catch (error) {
    if (error?.code === 'ENOTFOUND' || error?.code === 'ENODATA') {
      try {
        const aRecords = await withTimeout(resolver.resolve4(cleanDomain));
        if (Array.isArray(aRecords) && aRecords.length > 0) return { valid: true, via: 'a' };
      } catch {
        // Reject domain when neither MX nor A resolves.
      }
      return { valid: false, reason: error.code || 'not_found' };
    }
    return { valid: true, via: 'dns_timeout_bypass' };
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Build Solo Leveling "Player Invitation" OTP email subject, plain text, and Gmail-safe HTML. */
export function buildOtpEmailContent(code) {
  const safeCode = escapeHtml(code);
  const subject = `[ ! ] PLAYER INVITATION: ${code} — Accept to Awaken in GATEWORK`;
  const text = [
    '[ ! ] N O T I F I C A T I O N',
    '========================================',
    'YOU HAVE ACQUIRED THE QUALIFICATIONS TO BE A PLAYER.',
    'Will you accept the invitation to awaken inside GATEWORK?',
    '',
    `AWAKENING SEAL (6-DIGIT CODE): ${code}`,
    '',
    'Enter this 6-digit Awakening Seal in the GATEWORK System Window to bind your Hunter Class, Player Name, Résumé Vault, Quest Log, and Ability Stats across devices.',
    '',
    '[ ! ] WARNING: This Awakening Seal dissolves in 10 minutes.',
    'If you decline or did not trigger this summons, simply ignore this transmission.',
    '',
    'HUNTERS ASSOCIATION · GATEWORK SYSTEM',
  ].join('\n');

  const html = `
    <div style="margin:0;padding:24px 12px;background:#020612;font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#e6f4ff;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;border-collapse:separate;border-spacing:0;background:#050d20;border:2px solid #38bdf8;border-radius:6px;box-shadow:0 0 36px rgba(56,189,248,0.32);">
        <tr>
          <td style="height:4px;background:linear-gradient(90deg,#082042 0%,#38bdf8 38%,#ffffff 50%,#38bdf8 62%,#082042 100%);font-size:0;line-height:0;">&nbsp;</td>
        </tr>
        <tr>
          <td style="padding:28px 28px 18px;text-align:center;background:radial-gradient(ellipse at 50% 0%,rgba(56,189,248,0.22) 0%,rgba(5,13,32,0) 68%);">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:0 auto 18px;">
              <tr>
                <td style="width:28%;height:1px;background:#1e4d7a;font-size:0;line-height:0;">&nbsp;</td>
                <td style="padding:0 12px;text-align:center;white-space:nowrap;">
                  <span style="display:inline-block;padding:4px 14px;border:1.5px solid #38bdf8;border-radius:3px;background:#071b36;color:#7dd3fc;font-family:Consolas,'Courier New',monospace;font-size:12px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase;">[ ! ] NOTIFICATION</span>
                </td>
                <td style="width:28%;height:1px;background:#1e4d7a;font-size:0;line-height:0;">&nbsp;</td>
              </tr>
            </table>

            <p style="margin:0 0 8px;color:#38bdf8;font-family:Consolas,'Courier New',monospace;font-size:11px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;">HUNTERS ASSOCIATION · GATEWORK SYSTEM</p>
            <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:800;letter-spacing:0.06em;color:#ffffff;text-transform:uppercase;">YOU HAVE ACQUIRED THE QUALIFICATIONS TO BE A PLAYER.</h1>
            <p style="margin:0;color:#bae6fd;font-size:14px;line-height:1.6;">
              A Dungeon Gate has resonated with your signal.<br>
              <strong style="color:#ffffff;">Will you accept the invitation to awaken as a Hunter?</strong>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:0 28px 20px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:separate;border-spacing:6px 0;">
              <tr>
                <td style="width:33%;padding:9px 8px;background:#081630;border:1px solid #1a3f68;border-radius:4px;text-align:center;">
                  <div style="font-family:Consolas,'Courier New',monospace;font-size:10px;letter-spacing:0.14em;color:#7dd3fc;text-transform:uppercase;">STATUS</div>
                  <div style="margin-top:3px;font-size:12px;font-weight:700;color:#ffffff;letter-spacing:0.06em;">AWAKENING</div>
                </td>
                <td style="width:33%;padding:9px 8px;background:#081630;border:1px solid #1a3f68;border-radius:4px;text-align:center;">
                  <div style="font-family:Consolas,'Courier New',monospace;font-size:10px;letter-spacing:0.14em;color:#7dd3fc;text-transform:uppercase;">PROGRESSION</div>
                  <div style="margin-top:3px;font-size:12px;font-weight:700;color:#fbbf24;letter-spacing:0.06em;">LV.1 → LV.100</div>
                </td>
                <td style="width:33%;padding:9px 8px;background:#081630;border:1px solid #1a3f68;border-radius:4px;text-align:center;">
                  <div style="font-family:Consolas,'Courier New',monospace;font-size:10px;letter-spacing:0.14em;color:#7dd3fc;text-transform:uppercase;">LIVE GATES</div>
                  <div style="margin-top:3px;font-size:12px;font-weight:700;color:#38bdf8;letter-spacing:0.06em;">500+ ACTIVE</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:0 28px 22px;">
            <div style="padding:20px 18px;background:#07152c;border:1.5px solid #38bdf8;border-radius:5px;text-align:center;">
              <p style="margin:0 0 8px;font-family:Consolas,'Courier New',monospace;font-size:11px;font-weight:700;letter-spacing:0.22em;color:#7dd3fc;text-transform:uppercase;">◈ AWAKENING SEAL · ENTER TO ACCEPT ◈</p>
              <div style="padding:12px 10px;background:#030b1c;border:1px dashed #38bdf8;border-radius:4px;font-family:Consolas,'Courier New',monospace;font-size:34px;font-weight:800;letter-spacing:0.3em;color:#38bdf8;">${safeCode}</div>
              <p style="margin:12px 0 0;color:#a5c7e5;font-size:12.5px;line-height:1.55;">
                Enter this 6-digit seal inside the <strong style="color:#ffffff;">GATEWORK</strong> System Window to bind your Hunter Class, Player Name, Résumé Vault, Quest Log, and Stats across devices.
              </p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:0 28px 24px;text-align:center;">
            <div style="padding:10px 14px;background:#121324;border-left:3px solid #f59e0b;border-radius:3px;text-align:left;">
              <p style="margin:0;font-family:Consolas,'Courier New',monospace;font-size:11.5px;line-height:1.5;color:#fcd34d;">
                <strong>[ ! ] SYSTEM WARNING:</strong> This Awakening Seal dissolves in <strong>10 minutes</strong>.
              </p>
              <p style="margin:4px 0 0;font-size:11.5px;line-height:1.45;color:#94a3b8;">
                If you refuse this quest or did not trigger this summons, simply ignore this transmission.
              </p>
            </div>
            <p style="margin:18px 0 0;font-family:Consolas,'Courier New',monospace;font-size:10.5px;letter-spacing:0.18em;color:#64748b;text-transform:uppercase;">
              GATEWORK · HUNTER JOB SYSTEM · REMOTE CAREER WORKBENCH
            </p>
          </td>
        </tr>
        <tr>
          <td style="height:4px;background:linear-gradient(90deg,#082042 0%,#38bdf8 38%,#ffffff 50%,#38bdf8 62%,#082042 100%);font-size:0;line-height:0;">&nbsp;</td>
        </tr>
      </table>
    </div>
  `;

  return { subject, text, html };
}

/** Deliver a 6-digit GATEWORK sign-in OTP email via Gmail SMTP (or Resend). */
export async function sendOtpEmail({ to, code }) {
  const mail = getMailConfig();
  if (!mail) {
    throw new Error('EMAIL_NOT_CONFIGURED');
  }

  const { subject, text, html } = buildOtpEmailContent(code);

  if (mail.provider === 'resend') {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'GATEWORK SYSTEM <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
        html,
      }),
    });
    if (!resp.ok) {
      throw new Error(`RESEND_DELIVERY_FAILED_${resp.status}`);
    }
    return;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    auth: { user: mail.user, pass: mail.pass },
    tls: { rejectUnauthorized: true },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"GATEWORK SYSTEM" <${mail.user}>`,
    to,
    subject,
    text,
    html,
  });
}

function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
}

function sanitizeApplications(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const record of list) {
    const rawJob = record?.job;
    if (!rawJob || typeof rawJob !== 'object') continue;
    const id = cleanPlainString(String(rawJob.id ?? ''), 200);
    const title = cleanPlainString(rawJob.title, 220);
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    out.push({
      job: {
        id,
        title,
        company: cleanPlainString(rawJob.company, 140),
        location: cleanPlainString(rawJob.location, 220),
        source: cleanPlainString(rawJob.source, 80),
        workplace: cleanPlainString(rawJob.workplace, 40),
        type: cleanPlainString(rawJob.type, 60),
        country: cleanPlainString(rawJob.country, 16),
        date: typeof rawJob.date === 'number' && Number.isFinite(rawJob.date) ? rawJob.date : 0,
        description: cleanPlainString(rawJob.description, 15000),
        url: safeHttpUrl(rawJob.url),
      },
      status: ALLOWED_STATUSES.has(record.status) ? record.status : 'Saved',
      appliedAt: /^\d{4}-\d{2}-\d{2}$/.test(record.appliedAt || '') ? record.appliedAt : '',
      followUp: /^\d{4}-\d{2}-\d{2}$/.test(record.followUp || '') ? record.followUp : '',
      notes: cleanPlainString(record.notes, 400),
      ...(record.starred ? { starred: true } : {}),
      ...(record.extracted ? { extracted: true } : {}),
      ...(record.draft && typeof record.draft === 'object'
        ? {
            draft: {
              resume: cleanPlainString(record.draft.resume, 8000),
              cover: cleanPlainString(record.draft.cover, 5000),
            },
          }
        : {}),
    });
    if (out.length >= 200) break;
  }
  return out;
}

function sanitizeFilters(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {
    role: cleanPlainString(raw.role, 120),
    location: typeof raw.location === 'string' ? cleanPlainString(raw.location, 80) : 'Philippines',
    source: typeof raw.source === 'string' ? cleanPlainString(raw.source, 80) : 'all',
    liveAge: typeof raw.liveAge === 'string' && /^(?:0|1|3|7|30)$/.test(raw.liveAge) ? raw.liveAge : '0',
    workMode: ['all', 'remote', 'onsite'].includes(raw.workMode) ? raw.workMode : 'all',
  };
  if (typeof raw.exclude === 'string') out.exclude = cleanPlainString(raw.exclude, 120);
  if (typeof raw.timezone === 'string') out.timezone = cleanPlainString(raw.timezone, 20);
  if (typeof raw.level === 'string') out.level = cleanPlainString(raw.level, 20);
  if (typeof raw.contractType === 'string') out.contractType = cleanPlainString(raw.contractType, 20);
  if (typeof raw.minPayPhp === 'number' && Number.isFinite(raw.minPayPhp)) out.minPayPhp = Math.max(0, Math.min(10000000, raw.minPayPhp));
  if (raw.resumeProfiles && typeof raw.resumeProfiles === 'object' && Array.isArray(raw.resumeProfiles.slots)) {
    out.resumeProfiles = {
      active: Math.max(0, Math.min(2, Number(raw.resumeProfiles.active) || 0)),
      slots: raw.resumeProfiles.slots.slice(0, 3).map(s => ({
        name: typeof s?.name === 'string' ? cleanSafeLabel(s.name, 40) || 'Profile' : 'Profile',
        text: cleanPlainString(s?.text, 25000),
      })),
    };
  }
  if (Array.isArray(raw.savedSearches)) {
    out.savedSearches = raw.savedSearches
      .slice(0, 8)
      .filter(s => s && typeof s.label === 'string')
      .map(s => ({
        label: cleanSafeLabel(s.label, 48),
        role: cleanPlainString(s.role, 120),
        location: cleanPlainString(s.location, 80),
        workMode: ['all', 'remote', 'onsite'].includes(s.workMode) ? s.workMode : 'all',
      }))
      .filter(s => s.label);
  }
  if (Array.isArray(raw.hiddenIds)) {
    out.hiddenIds = raw.hiddenIds.slice(0, 200).map(id => cleanPlainString(String(id), 200)).filter(Boolean);
  }
  if (typeof raw.accent === 'string' && ['emerald', 'cyan', 'violet', 'amber', 'crimson', 'jade', 'ice', 'solar', 'abyss', 'dragon', 'radiance'].includes(raw.accent)) {
    out.accent = raw.accent;
  }
  if (Array.isArray(raw.resumeVault)) {
    out.resumeVault = raw.resumeVault.slice(0, 6).map(v => ({
      id: cleanPlainString(String(v?.id || ''), 80),
      name: typeof v?.name === 'string' ? cleanSafeLabel(v.name, 48) || 'Saved Résumé' : 'Saved Résumé',
      text: cleanPlainString(v?.text, 25000),
      savedAt: cleanPlainString(v?.savedAt, 20),
    }));
  }
  if (typeof raw.weeklyGoal === 'number' && Number.isFinite(raw.weeklyGoal)) {
    out.weeklyGoal = Math.max(1, Math.min(200, Math.round(raw.weeklyGoal)));
  }
  // SECURITY: Never persist plaintext API keys in filters JSONB (`raw.geminiKey` is intentionally stripped; keys live encrypted in `jr_user_secrets`).
  if (Array.isArray(raw.outreach)) {
    out.outreach = raw.outreach.slice(0, 200).map(o => ({
      id: cleanPlainString(String(o?.id || ''), 80),
      contact: cleanPlainString(o?.contact, 80),
      company: cleanPlainString(o?.company, 80),
      role: cleanPlainString(o?.role, 120),
      channel: cleanPlainString(o?.channel || 'LinkedIn DM', 30) || 'LinkedIn DM',
      status: cleanPlainString(o?.status || 'Sent', 30) || 'Sent',
      date: /^\d{4}-\d{2}-\d{2}$/.test(o?.date || '') ? o.date : '',
    }));
  }
  if (raw.hunterProfile && typeof raw.hunterProfile === 'object' && !Array.isArray(raw.hunterProfile)) {
    const hp = raw.hunterProfile;
    const cleanedName = cleanSafeLabel(hp.hunterName, 24).toUpperCase();
    const cleanedGuild = cleanSafeLabel(hp.hunterGuild, 32);
    const cleanedClass = typeof hp.hunterClass === 'string' && HUNTER_CLASSES.includes(hp.hunterClass) ? hp.hunterClass : 'ASSASSIN';
    const rawStage = Math.floor(Number(hp.classStage) || 0);
    const cleanedStage = rawStage >= 2 && rawStage <= 5 ? rawStage : 0;
    let cleanedHistory = null;
    if (hp.classHistory && typeof hp.classHistory === 'object' && !Array.isArray(hp.classHistory)) {
      const allowedHistKeys = ['stage2', 'stage2Stat', 'stage3', 'stage3Stat', 'stage3Combo', 'stage4', 'stage4Stat', 'stage5', 'stage5Stat'];
      const tmp = {};
      for (const k of allowedHistKeys) {
        if (typeof hp.classHistory[k] === 'string' && hp.classHistory[k].trim()) {
          tmp[k] = cleanSafeLabel(hp.classHistory[k], 48);
        }
      }
      if (Object.keys(tmp).length) cleanedHistory = tmp;
    }
    out.hunterProfile = {
      hunterName: cleanedName || 'HUNTER',
      nameLocked: Boolean(hp.nameLocked),
      hunterGuild: cleanedGuild,
      hunterClass: cleanedClass,
      classLocked: Boolean(hp.classLocked),
      ...(hp.mythicAscended ? { mythicAscended: true } : {}),
      ...(cleanedStage ? { classStage: cleanedStage } : {}),
      ...(cleanedHistory ? { classHistory: cleanedHistory } : {}),
      statAlloc: normalizeStatAlloc(hp.statAlloc),
    };
  }
  if (raw.soloSystem && typeof raw.soloSystem === 'object' && !Array.isArray(raw.soloSystem)) {
    const ss = raw.soloSystem;
    const allowedFrames = new Set(['default', 'obsidian', 'goldfoil', 'glitch']);
    const cleanOwnedGear = Array.isArray(ss.ownedGearIds)
      ? [...new Set(ss.ownedGearIds.map(x => cleanPlainString(String(x), 40)).filter(Boolean))].slice(0, 40)
      : null;
    const cleanEquipped = ss.equippedGear && typeof ss.equippedGear === 'object' && !Array.isArray(ss.equippedGear)
      ? {
          weapon: cleanPlainString(ss.equippedGear.weapon, 40),
          armor: cleanPlainString(ss.equippedGear.armor, 40),
          accessory: cleanPlainString(ss.equippedGear.accessory, 40),
        }
      : null;
    const cleanKeys = ss.dungeonKeys && typeof ss.dungeonKeys === 'object' && !Array.isArray(ss.dungeonKeys)
      ? {
          C: Math.max(0, Math.min(99, Math.floor(Number(ss.dungeonKeys.C) || 0))),
          B: Math.max(0, Math.min(99, Math.floor(Number(ss.dungeonKeys.B) || 0))),
          A: Math.max(0, Math.min(99, Math.floor(Number(ss.dungeonKeys.A) || 0))),
          S: Math.max(0, Math.min(99, Math.floor(Number(ss.dungeonKeys.S) || 0))),
        }
      : null;
    out.soloSystem = {
      bonusXp: Math.max(0, Math.min(50000, Math.floor(Number(ss.bonusXp) || 0))),
      bonusGold: Math.max(0, Math.min(100000, Math.floor(Number(ss.bonusGold) || 0))),
      goldSpent: Math.max(0, Math.min(100000, Math.floor(Number(ss.goldSpent) || 0))),
      unlockedShopIds: Array.isArray(ss.unlockedShopIds)
        ? [...new Set(ss.unlockedShopIds.map(x => cleanPlainString(String(x), 40)).filter(Boolean))].slice(0, 20)
        : [],
      licenseFrame: allowedFrames.has(ss.licenseFrame) ? ss.licenseFrame : 'default',
      streakShields: Math.max(0, Math.min(10, Math.floor(Number(ss.streakShields) || 0))),
      leaderboardOptIn: ss.leaderboardOptIn !== false,
      bossClears: Math.max(0, Math.min(500, Math.floor(Number(ss.bossClears) || 0))),
      ...(cleanOwnedGear ? { ownedGearIds: cleanOwnedGear } : {}),
      ...(cleanEquipped ? { equippedGear: cleanEquipped } : {}),
      ...(cleanKeys ? { dungeonKeys: cleanKeys } : {}),
      ...(typeof ss.jejuClaimedWeek === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ss.jejuClaimedWeek) ? { jejuClaimedWeek: ss.jejuClaimedWeek } : {}),
      ...(typeof ss.orbBestGrade === 'string' && ss.orbBestGrade.trim() ? { orbBestGrade: cleanSafeLabel(ss.orbBestGrade, 24) } : {}),
      ...(typeof ss.equippedTitle === 'string' && ss.equippedTitle.trim() ? { equippedTitle: cleanSafeLabel(ss.equippedTitle, 48) } : {}),
      ...(typeof ss.guildMotto === 'string' && ss.guildMotto.trim() ? { guildMotto: cleanSafeLabel(ss.guildMotto, 80) } : {}),
      ...(typeof ss.guildCrest === 'string' && ss.guildCrest.trim() ? { guildCrest: cleanPlainString(ss.guildCrest, 12) } : {}),
      ...(Number.isFinite(Number(ss.towerClaimedFloor)) && Number(ss.towerClaimedFloor) > 0
        ? { towerClaimedFloor: Math.max(0, Math.min(100, Math.floor(Number(ss.towerClaimedFloor)))) }
        : {}),
      ...(ss.gearEnhancements && typeof ss.gearEnhancements === 'object' && !Array.isArray(ss.gearEnhancements)
        ? {
            gearEnhancements: Object.fromEntries(
              Object.entries(ss.gearEnhancements)
                .slice(0, 40)
                .map(([k, v]) => [cleanPlainString(String(k), 40), Math.max(0, Math.min(5, Math.floor(Number(v) || 0)))])
                .filter(([k, v]) => k && v > 0)
            ),
          }
        : {}),
      ...(ss.weaponRunes && typeof ss.weaponRunes === 'object' && !Array.isArray(ss.weaponRunes)
        ? {
            weaponRunes: Object.fromEntries(
              Object.entries(ss.weaponRunes)
                .slice(0, 10)
                .map(([k, v]) => [cleanPlainString(String(k), 32), cleanPlainString(String(v || ''), 32)])
                .filter(([k, v]) => Boolean(k && v))
            ),
          }
        : {}),
      ...(ss.daily && typeof ss.daily === 'object'
        ? {
            daily: {
              date: /^\d{4}-\d{2}-\d{2}$/.test(ss.daily.date || '') ? ss.daily.date : '',
              reviewed: Math.max(0, Math.min(99, Math.floor(Number(ss.daily.reviewed) || 0))),
              tailored: Math.max(0, Math.min(99, Math.floor(Number(ss.daily.tailored) || 0))),
              claimed: Boolean(ss.daily.claimed),
              reward: cleanPlainString(ss.daily.reward, 32),
            },
          }
        : {}),
    };
  }
  return out;
}

/** Validate and clamp user workspace state before persistence. */
export function sanitizeUserState(raw) {
  const input = raw && typeof raw === 'object' ? stripDangerousKeys(raw) : {};
  return {
    resumeText: cleanPlainString(input.resumeText, 25000),
    applications: sanitizeApplications(input.applications),
    filters: sanitizeFilters(input.filters),
    theme: input.theme === 'light' ? 'light' : 'dark',
  };
}

/** Merge local guest workspace into existing cloud state on first sign-in. */
export function mergeUserState(cloudRaw, localRaw) {
  const cloud = sanitizeUserState(cloudRaw);
  const local = sanitizeUserState(localRaw);
  const byId = new Map();

  for (const entry of cloud.applications) {
    byId.set(entry.job.id, entry);
  }
  for (const entry of local.applications) {
    if (!byId.has(entry.job.id)) {
      byId.set(entry.job.id, entry);
    }
  }

  const hasCloudFilters = Object.keys(cloudRaw?.filters || {}).length > 0;
  const mergedFilters = hasCloudFilters ? { ...local.filters, ...cloud.filters } : { ...local.filters };
  const cloudHp = cloud.filters.hunterProfile;
  const localHp = local.filters.hunterProfile;
  if (cloudHp || localHp) {
    const cloudSpent = Object.values(cloudHp?.statAlloc || {}).reduce((sum, val) => sum + (Number(val) || 0), 0);
    const useCloudClass = Boolean(cloudHp?.classLocked || (cloudHp?.hunterClass && cloudHp.hunterClass !== 'ASSASSIN'));
    const useCloudName = Boolean(cloudHp?.nameLocked || (cloudHp?.hunterName && cloudHp.hunterName !== 'HUNTER'));
    const mergedStage = useCloudClass
      ? (cloudHp?.classStage || 0)
      : (localHp?.classStage || cloudHp?.classStage || 0);
    const mergedHistory = useCloudClass
      ? (cloudHp?.classHistory || null)
      : (localHp?.classHistory || cloudHp?.classHistory || null);
    mergedFilters.hunterProfile = {
      hunterName: useCloudName ? cloudHp.hunterName : (localHp?.hunterName || cloudHp?.hunterName || 'HUNTER'),
      nameLocked: Boolean(cloudHp?.nameLocked || (!useCloudName && localHp?.nameLocked)),
      hunterGuild: cloudHp?.hunterGuild || localHp?.hunterGuild || '',
      hunterClass: useCloudClass ? cloudHp.hunterClass : (localHp?.hunterClass || cloudHp?.hunterClass || 'ASSASSIN'),
      classLocked: Boolean(cloudHp?.classLocked || (!useCloudClass && localHp?.classLocked)),
      ...((cloudHp?.mythicAscended || (!useCloudClass && localHp?.mythicAscended)) ? { mythicAscended: true } : {}),
      ...(mergedStage >= 2 ? { classStage: mergedStage } : {}),
      ...(mergedHistory ? { classHistory: mergedHistory } : {}),
      statAlloc: cloudSpent > 0 ? cloudHp.statAlloc : (localHp?.statAlloc || cloudHp?.statAlloc || normalizeStatAlloc()),
    };
  }
  if (!cloud.filters.outreach?.length && local.filters.outreach?.length) {
    mergedFilters.outreach = local.filters.outreach;
  }
  const cSs = cloud.filters.soloSystem;
  const lSs = local.filters.soloSystem;
  if (cSs || lSs) {
    const c = cSs || {};
    const l = lSs || {};
    mergedFilters.soloSystem = {
      ...l,
      ...c,
      bonusXp: Math.max(Number(c.bonusXp) || 0, Number(l.bonusXp) || 0),
      bonusGold: Math.max(Number(c.bonusGold) || 0, Number(l.bonusGold) || 0),
      goldSpent: Math.max(Number(c.goldSpent) || 0, Number(l.goldSpent) || 0),
      bossClears: Math.max(Number(c.bossClears) || 0, Number(l.bossClears) || 0),
      streakShields: Math.max(Number(c.streakShields) || 0, Number(l.streakShields) || 0),
      unlockedShopIds: [...new Set([...(c.unlockedShopIds || []), ...(l.unlockedShopIds || [])])].slice(0, 20),
      ownedGearIds: [...new Set([...(c.ownedGearIds || []), ...(l.ownedGearIds || [])])].slice(0, 40),
      equippedGear: {
        weapon: c.equippedGear?.weapon || l.equippedGear?.weapon || '',
        armor: c.equippedGear?.armor || l.equippedGear?.armor || '',
        accessory: c.equippedGear?.accessory || l.equippedGear?.accessory || '',
      },
      equippedTitle: c.equippedTitle || l.equippedTitle || '',
      towerClaimedFloor: Math.max(Number(c.towerClaimedFloor) || 0, Number(l.towerClaimedFloor) || 0),
    };
  }

  return {
    resumeText: cloud.resumeText || local.resumeText,
    applications: [...byId.values()].slice(0, 200),
    filters: mergedFilters,
    theme: cloudRaw?.theme ? cloud.theme : local.theme,
  };
}

/** Look up active authenticated user from session cookie and touch last-opened presence timestamps. */
export async function resolveAuthenticatedUser(request, sql, { touchPresence = true, forceTouch = false } = {}) {
  const cookies = parseCookies(request.headers.get('cookie'));
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || rawToken.length < 16 || rawToken.length > 256) return null;

  const tokenHash = hashSessionToken(rawToken);
  const rows = await sql`
    SELECT u.id, u.email, u.display_name, (u.password_hash IS NOT NULL) AS has_password, s.token_hash, s.last_seen_at
    FROM jr_sessions s
    JOIN jr_users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > NOW()
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;

  if (touchPresence) {
    const lastSeenMs = row.last_seen_at ? Date.parse(row.last_seen_at) : 0;
    const stale = forceTouch || !lastSeenMs || Number.isNaN(lastSeenMs) || Date.now() - lastSeenMs >= 45_000;
    if (stale) {
      try {
        await sql`UPDATE jr_sessions SET last_seen_at = NOW() WHERE token_hash = ${tokenHash}`;
        await sql`UPDATE jr_users SET last_login_at = NOW() WHERE id = ${row.id}`;
      } catch {
        // Non-fatal if running against a minimal read-only test stub.
      }
    }
  }

  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name || row.email.split('@')[0],
    hasPassword: Boolean(row.has_password),
    isAdmin: isAdminEmail(row.email),
    tokenHash: row.token_hash,
  };
}
