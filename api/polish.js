export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim().slice(0, 12000) : '';
    const apiKey = String(body?.apiKey || process.env.GEMINI_API_KEY || '')
      .trim()
      .replace(/^["']|["']$/g, '');

    if (!prompt) {
      return Response.json({ ok: false, error: 'Missing prompt' }, { status: 400 });
    }
    if (!apiKey) {
      return Response.json({ ok: false, error: 'Missing API key', invalidKey: true }, { status: 400 });
    }

    let models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-1.5-flash'];
    try {
      const listRes = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        headers: { 'x-goog-api-key': apiKey },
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
    let lastError = 'AI request failed';
    let invalidKey = false;

    const endpointsForModel = model =>
      /^AQ\./.test(apiKey)
        ? [
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`,
          ]
        : [`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`];

    for (const model of models) {
      for (const endpoint of endpointsForModel(model)) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
        });

        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          if (text) {
            return Response.json({ ok: true, text, model }, { status: 200 });
          }
          lastStatus = 502;
          lastError = 'Empty AI response';
          continue;
        }

        const errBody = await res.json().catch(() => ({}));
        const errMsg = errBody?.error?.message || `HTTP ${res.status}`;
        lastStatus = res.status;
        lastError = `${res.status}: ${errMsg}`;
        if (res.status === 400 && /api.?key.*(invalid|not valid)/i.test(errMsg)) {
          invalidKey = true;
          break;
        }
      }
      if (invalidKey) break;
    }

    return Response.json({ ok: false, error: lastError, invalidKey }, { status: lastStatus });
  } catch (error) {
    return Response.json({ ok: false, error: String(error?.message || 'Server error') }, { status: 500 });
  }
}
