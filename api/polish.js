import {
  SECURITY_CONFIG,
  checkRateLimit,
  cleanPlainString,
  decryptSecretValue,
  encryptSecretValue,
  ensureAccountSchema,
  getClientIpHash,
  getDatabaseUrl,
  getSql,
  isPlainHttpInProduction,
  isSameOriginRequest,
  jsonResponse,
  maskApiKey,
  readValidatedJsonBody,
  recordAuditLog,
  resolveAuthenticatedUser,
  safeErrorResponse,
  safeLogError,
} from '../lib/server/auth-core.js';

const API_KEY_FORMAT_RE = /^[A-Za-z0-9._-]{20,220}$/;

export async function POST(request, { sqlClient = null, fetcher = fetch } = {}) {
  if (isPlainHttpInProduction(request)) {
    return safeErrorResponse('HTTPS is required.', 403);
  }
  if (!isSameOriginRequest(request)) {
    return safeErrorResponse('Cross-origin requests are not allowed.', 403);
  }

  const parsed = await readValidatedJsonBody(request, { maxBytes: SECURITY_CONFIG.maxJsonPolishBytes });
  if (!parsed.ok) {
    return safeErrorResponse(parsed.error, parsed.status);
  }
  const body = parsed.body;
  const action = cleanPlainString(body?.action || 'generate', 24);
  const ipHash = getClientIpHash(request);
  const hasDb = Boolean(getDatabaseUrl() || sqlClient);

  try {
    const sql = hasDb ? (sqlClient || getSql()) : null;
    let user = null;
    if (sql) {
      await ensureAccountSchema(sql);
      user = await resolveAuthenticatedUser(request, sql, { touchPresence: false }).catch(() => null);
    }

    // Encrypted server-side BYOK vault management (never exposes raw API key back to client)
    if (action === 'save-key') {
      if (!user || !sql) {
        return safeErrorResponse('Sign in to store an encrypted API key in your Hunter Vault.', 401);
      }
      const rawKey = cleanPlainString(body?.apiKey, 220).replace(/^["']|["']$/g, '');
      if (!rawKey) {
        await sql`DELETE FROM jr_user_secrets WHERE user_id = ${user.id}`;
        await recordAuditLog(sql, { actorUserId: user.id, action: 'clear-ai-key', targetId: user.id, ipHash });
        return jsonResponse({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY), maskedKey: '' });
      }
      if (!API_KEY_FORMAT_RE.test(rawKey)) {
        return safeErrorResponse('Invalid Gemini API key format.', 400);
      }
      const encrypted = encryptSecretValue(rawKey, 'vault');
      await sql`
        INSERT INTO jr_user_secrets (user_id, encrypted_gemini_key, updated_at)
        VALUES (${user.id}, ${encrypted}, NOW())
        ON CONFLICT (user_id) DO UPDATE
        SET encrypted_gemini_key = EXCLUDED.encrypted_gemini_key,
            updated_at = NOW()
      `;
      await recordAuditLog(sql, { actorUserId: user.id, action: 'save-ai-key', targetId: user.id, ipHash });
      return jsonResponse({ ok: true, hasKey: true, maskedKey: maskApiKey(rawKey) });
    }

    if (action === 'clear-key') {
      if (user && sql) {
        await sql`DELETE FROM jr_user_secrets WHERE user_id = ${user.id}`;
        await recordAuditLog(sql, { actorUserId: user.id, action: 'clear-ai-key', targetId: user.id, ipHash });
      }
      return jsonResponse({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY), maskedKey: '' });
    }

    // Rate-limit AI generation per user/IP (20 requests per 10 minutes)
    const rateKey = user ? `polish_usr:${user.id}` : `polish_ip:${ipHash}`;
    const gate = await checkRateLimit(sql, { key: rateKey, limit: 20, windowSeconds: 600 });
    if (!gate.allowed) {
      return safeErrorResponse(
        `AI Forge rate limit reached. Please wait ${gate.retryAfter}s.`,
        429,
        { retryAfter: gate.retryAfter },
        { 'Retry-After': String(gate.retryAfter) }
      );
    }

    const prompt = cleanPlainString(body?.prompt, 12000);
    if (!prompt || prompt.length < 8) {
      return safeErrorResponse('Prompt is required.', 400);
    }

    // Resolve API key securely on the server:
    // 1) Submitted one-shot key (validated & optionally vaulted if signed-in and saveToVault=true)
    // 2) Signed-in user's AES-256-GCM encrypted key in jr_user_secrets
    // 3) Server-configured process.env.GEMINI_API_KEY
    let apiKey = cleanPlainString(body?.apiKey || request.headers.get('x-gemini-key') || '', 220).replace(/^["']|["']$/g, '');
    if (apiKey && !API_KEY_FORMAT_RE.test(apiKey)) {
      return safeErrorResponse('Invalid Gemini API key format.', 400, { invalidKey: true });
    }
    if (apiKey && user && sql && body?.saveToVault !== false) {
      const encrypted = encryptSecretValue(apiKey, 'vault');
      await sql`
        INSERT INTO jr_user_secrets (user_id, encrypted_gemini_key, updated_at)
        VALUES (${user.id}, ${encrypted}, NOW())
        ON CONFLICT (user_id) DO UPDATE
        SET encrypted_gemini_key = EXCLUDED.encrypted_gemini_key,
            updated_at = NOW()
      `.catch(() => {});
    }
    if (!apiKey && user && sql) {
      const secRows = await sql`
        SELECT encrypted_gemini_key
        FROM jr_user_secrets
        WHERE user_id = ${user.id}
        LIMIT 1
      `.catch(() => []);
      if (secRows?.[0]?.encrypted_gemini_key) {
        apiKey = decryptSecretValue(secRows[0].encrypted_gemini_key, 'vault');
      }
    }
    if (!apiKey) {
      apiKey = cleanPlainString(process.env.GEMINI_API_KEY || '', 220).replace(/^["']|["']$/g, '');
    }

    if (!apiKey) {
      return safeErrorResponse('Connect a Gemini API key to use AI Forge.', 400, { needsKey: true, invalidKey: true });
    }

    let models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-1.5-flash'];
    try {
      const listRes = await fetcher('https://generativelanguage.googleapis.com/v1beta/models', {
        headers: { 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(5000),
      });
      if (listRes.ok) {
        const listData = await listRes.json();
        const available = (listData?.models || [])
          .filter(
            m =>
              m.supportedGenerationMethods?.includes('generateContent') &&
              /gemini/i.test(m.name) &&
              !/(tts|image|audio|embedding|vision|robotics|computer-use)/i.test(m.name)
          )
          .map(m => m.name.replace(/^models\//, ''));
        if (available.length) {
          available.sort((a, b) => (/flash/i.test(b) ? 1 : 0) - (/flash/i.test(a) ? 1 : 0));
          models = available.slice(0, 4);
        }
      }
    } catch {}

    let lastStatus = 502;
    let invalidKey = false;
    let quotaExceeded = false;

    const endpointsForModel = model =>
      /^AQ\./.test(apiKey)
        ? [
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`,
          ]
        : [`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`];

    for (const model of models) {
      for (const endpoint of endpointsForModel(model)) {
        const res = await fetcher(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
          signal: AbortSignal.timeout(14000),
        });

        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          if (text) {
            return jsonResponse({ ok: true, text, model }, 200);
          }
          lastStatus = 502;
          continue;
        }

        const errBody = await res.json().catch(() => ({}));
        const errMsg = String(errBody?.error?.message || '');
        lastStatus = res.status;
        if (res.status === 429) {
          quotaExceeded = true;
        }
        if ((res.status === 400 || res.status === 401 || res.status === 403) && /api.?key.*(invalid|not valid|expired)|permission/i.test(errMsg)) {
          invalidKey = true;
          break;
        }
      }
      if (invalidKey) break;
    }

    if (invalidKey) {
      return safeErrorResponse('Gemini API key was rejected. Please verify or replace your key.', 400, { invalidKey: true });
    }
    if (quotaExceeded) {
      return safeErrorResponse('Gemini API rate limit reached. Please wait a moment and try again.', 429);
    }
    return safeErrorResponse('AI polishing service is temporarily unavailable.', lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502);
  } catch (error) {
    safeLogError('[api/polish POST]', error);
    return safeErrorResponse('AI polishing request could not be completed.', 500);
  }
}
