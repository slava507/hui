// Supabase Edge Function «ai»: помощник на Gemini. Ключ Gemini лежит в секрете GEMINI_API_KEY (не в приложении).
// Принимает только вошедших пользователей, ограничивает число вопросов в день, сам подбирает бесплатную модель
// и при лимите/ошибке переключается на следующую.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const SYSTEM = 'Ты — помощник студента в приложении-планнере. Отвечай по-русски, коротко и по делу, без воды. ' +
  'Ниже данные пользователя: расписание, ДЗ, экзамены, заметки. Опирайся только на них, ничего не выдумывай: ' +
  'если данных нет, так и скажи. Для планов и списков используй короткие пункты.';
let cache = { at: 0, list: [] };
async function models(key) {
  const fixed = (Deno.env.get('GEMINI_MODELS') || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (fixed.length) return fixed;
  if (cache.list.length && Date.now() - cache.at < 6 * 3600e3) return cache.list;
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
  if (!r.ok) throw new Error('models ' + r.status);
  const j = await r.json();
  const all = (j.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini/.test(m.name) && /flash/.test(m.name) &&
      !/(image|tts|live|audio|robotics|embedding|computer|native|thinking|exp)/.test(m.name))
    .map((m) => m.name.replace('models/', ''));
  const rank = (n) => (/lite/.test(n) ? 10 : 0) + (/preview/.test(n) ? 5 : 0);
  all.sort((a, b) => rank(a) - rank(b) || b.localeCompare(a, undefined, { numeric: true }));
  cache = { at: Date.now(), list: all };
  return all;
}
async function whoAmI(req) {
  const auth = req.headers.get('authorization') || '';
  if (!/^Bearer\s+\S+/i.test(auth)) return null;
  const r = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', {
    headers: { apikey: req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '', Authorization: auth },
  });
  return r.ok ? await r.json() : null;
}
async function allowed(req) {
  const max = parseInt(Deno.env.get('AI_DAILY_LIMIT') || '60', 10);
  try {
    const r = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/rpc/ai_hit', {
      method: 'POST',
      headers: { apikey: req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '', Authorization: req.headers.get('authorization') || '', 'Content-Type': 'application/json' },
      body: JSON.stringify({ max }),
    });
    if (r.status === 404) return true; // функция лимита не установлена: не блокируем
    if (!r.ok) return true;
    return (await r.json()) === true;
  } catch (_e) { return true; }
}
const GEN = 'https://generativelanguage.googleapis.com/v1beta/models/';
// Размышления модели делают ответ в разы медленнее, для чата они не нужны: выключаем, где модель это умеет.
const gcfg = (m, think) => {
  const c = { temperature: 0.6, maxOutputTokens: 1500 };
  if (think) {
    if (/2\.5/.test(m) && !/pro/.test(m)) c.thinkingConfig = { thinkingBudget: 0 };
    else if (/gemini-3/.test(m)) c.thinkingConfig = { thinkingLevel: 'low' };
  }
  return c;
};
async function gen(m, key, system, contents, stream) {
  for (const think of [true, false]) {
    const cfg = gcfg(m, think);
    const r = await fetch(GEN + m + (stream ? ':streamGenerateContent?alt=sse' : ':generateContent'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: cfg }),
    });
    if (r.status === 400 && think && cfg.thinkingConfig) continue; // модель не принимает такой параметр: повторяем без него
    return r;
  }
}
async function* pieces(r) {
  const reader = r.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue;
      try {
        const j = JSON.parse(line.slice(5));
        const t = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map((p) => p.text || '').join('');
        if (t) yield t;
      } catch (_e) { /* неполная строка */ }
    }
  }
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) return json({ error: 'no_key' }, 500);
  // проверка входа, лимит и список моделей идут одновременно, чтобы не ждать друг друга
  const [user, okLimit, list] = await Promise.all([whoAmI(req), allowed(req), models(key).catch(() => null)]);
  if (!user) return json({ error: 'auth' }, 401);
  let body;
  try { body = await req.json(); } catch (_e) { return json({ error: 'bad_json' }, 400); }
  const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-14)
    .map((m) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.text || '').slice(0, 4000) }] }))
    .filter((m) => m.parts[0].text);
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'empty' }, 400);
  if (!okLimit) return json({ error: 'limit' }, 429);
  if (!list || !list.length) return json({ error: 'models' }, 503);
  const system = SYSTEM + '\n\n' + String(body.context || '').slice(0, 20000);
  const stream = body.stream === true;
  for (const m of list.slice(0, 5)) {
    let r;
    try { r = await gen(m, key, system, msgs, stream); } catch (_e) { continue; }
    if (r.status === 401 || r.status === 403) return json({ error: 'key' }, 502);
    if (!r.ok) continue;
    if (!stream) {
      const j = await r.json();
      const text = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map((p) => p.text || '').join('');
      if (text) return json({ text, model: m });
      continue;
    }
    const it = pieces(r)[Symbol.asyncIterator]();
    let first;
    try { first = await it.next(); } catch (_e) { continue; }
    if (first.done) continue;
    const enc = new TextEncoder();
    const line = (o) => enc.encode(JSON.stringify(o) + '\n');
    const rs = new ReadableStream({
      async start(c) {
        c.enqueue(line({ t: first.value }));
        try { for (;;) { const n = await it.next(); if (n.done) break; c.enqueue(line({ t: n.value })); } } catch (_e) { c.enqueue(line({ err: 1 })); }
        c.enqueue(line({ done: 1, model: m }));
        c.close();
      },
    });
    return new Response(rs, { headers: { ...CORS, 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  return json({ error: 'all_models_failed' }, 503);
});
