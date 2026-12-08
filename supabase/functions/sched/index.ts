// Supabase Edge Function «sched»: запасной путь для скачивания календаря расписания через сервер.
// Нужна, если сайт не отдаёт файл самому приложению. Работает только для вошедших пользователей и только для sevsu.ru.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
const HDR = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  'Accept': 'text/calendar,text/plain,text/html;q=0.9,*/*;q=0.8', 'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.5',
};
const out = (t, s = 200, ct = 'text/plain; charset=utf-8') => new Response(t, { status: s, headers: { ...CORS, 'Content-Type': ct } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const auth = req.headers.get('authorization') || '';
  if (!/^Bearer\s+\S+/i.test(auth)) return out('auth', 401);
  const u = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', { headers: { apikey: req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '', Authorization: auth } });
  if (!u.ok) return out('auth', 401);
  let url;
  try { url = new URL(new URL(req.url).searchParams.get('url') || ''); } catch (_e) { return out('bad url', 400); }
  if (url.protocol !== 'https:' || !(url.hostname === 'sevsu.ru' || url.hostname.endsWith('.sevsu.ru') || url.hostname === 'sevsu.su' || url.hostname.endsWith('.sevsu.su'))) return out('host not allowed', 403);
  try {
    const r = await fetch(url.toString(), { headers: HDR, redirect: 'follow' });
    const text = await r.text();
    return out(text, r.ok ? 200 : r.status, r.headers.get('content-type') || 'text/plain; charset=utf-8');
  } catch (e) { return out('fetch failed: ' + String(e && e.message || e), 502); }
});
