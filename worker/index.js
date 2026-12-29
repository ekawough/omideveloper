// Handles the few things static files can't: email sign-ups, buy link counts,
// and passing Showing Notes webhooks through to our server.
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const UPSTREAM = 'https://connect.omideveloper.com';

async function readSmallJson(request, max = 2000) {
  const text = await request.text();
  if (text.length > max) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; }
}

async function tooMany(request, env) {
  if (!env.LIMITER) return false;
  const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
  return !success;
}

async function subscribe(request, env) {
  const isForm = (request.headers.get('Content-Type') ?? '').includes('application/x-www-form-urlencoded');
  const body = isForm ? Object.fromEntries(new URLSearchParams((await request.text()).slice(0, 2000))) : await readSmallJson(request);
  const done = (data, status) => (isForm
    ? new Response(data.ok ? 'You’re on the list.' : data.error, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    : json(data, status));
  if (!body) return done({ error: 'Bad request.' }, 400);
  if (body.company) return done({ ok: true }, 200); // a bot filled the hidden field
  const email = String(body.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return done({ error: 'Enter a valid email address.' }, 400);
  try {
    await env.DB.prepare('INSERT INTO subscribers (email) VALUES (?) ON CONFLICT (email) DO NOTHING').bind(email).run();
    return done({ ok: true }, 200);
  } catch (error) {
    console.error('subscribe failed', error.message);
    return done({ error: 'Sign-ups aren’t working right now.' }, 503);
  }
}

async function click(request, env) {
  const body = await readSmallJson(request);
  const ok = /^[a-z0-9-]{1,64}$/;
  if (!body || !ok.test(body.page) || !ok.test(body.spot)) return json({ error: 'Bad request.' }, 400);
  try {
    await env.DB.prepare("INSERT INTO clicks (day, page, spot, count) VALUES (date('now'), ?, ?, 1) ON CONFLICT (day, page, spot) DO UPDATE SET count = count + 1").bind(body.page, body.spot).run();
  } catch (error) {
    console.error('click failed', error.message);
  }
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/showing-notes/')) {
      try {
        return await fetch(new Request(UPSTREAM + url.pathname + url.search, request), { redirect: 'manual' });
      } catch {
        return json({ error: 'Showing Notes is not reachable right now.' }, 502);
      }
    }
    const route = { '/api/subscribe': subscribe, '/api/click': click }[url.pathname];
    if (!route) return url.pathname.startsWith('/api/') ? json({ error: 'Not found.' }, 404) : env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'Not allowed.' }, 403);
    if (await tooMany(request, env)) return json({ error: 'Too many tries. Wait a minute.' }, 429);
    return route(request, env);
  },
};
