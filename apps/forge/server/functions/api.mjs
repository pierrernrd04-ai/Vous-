// API du service de rappels FORGE : /api/vapid, /api/status, /api/subscribe, /api/unsubscribe, /api/test, /api/ics.
// CORS ouvert : l'app peut être servie depuis un autre domaine (GitHub Pages, aperçu…).
import { store, subKey, push, publicKey } from '../lib/store.mjs';
import { R } from '../lib/rules.mjs';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
};
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });
const validSub = (s) => s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 && s.keys?.p256dh && s.keys?.auth;
const b64urlJSON = (v) => JSON.parse(Buffer.from(String(v).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url), route = url.pathname.replace(/^\/api\//, '').replace(/\.ics$/, '');
  const s = store();
  try {
    if (route === 'vapid' && req.method === 'GET') return json({ publicKey: await publicKey(s) });
    if (route === 'status' && req.method === 'GET') {
      const hb = await s.get('heartbeat', { type: 'json' });
      return json({ ok: !!hb && Date.now() - hb.at < 5 * 60e3, at: hb?.at || null, sent: hb?.sent || 0 });
    }
    // Calendrier : un vrai lien https .ics est ce que l'iPhone ouvre le mieux (« Ajouter tout »).
    if (route === 'ics' && req.method === 'GET') {
      let p;
      try { p = b64urlJSON(url.searchParams.get('p') || ''); } catch { return json({ error: 'paramètre invalide' }, 400); }
      const prefs = R.clean(p);
      const start = /^\d{4}-\d{2}-\d{2}$/.test(p.start) ? p.start : new Date().toISOString().slice(0, 10);
      const days = Math.min(60, Math.max(1, +p.days || 21));
      return new Response(R.ics(prefs.reminders, start, days), {
        headers: { ...CORS, 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="forge-rappels.ics"', 'cache-control': 'no-store' },
      });
    }
    if (req.method !== 'POST') return json({ error: 'introuvable' }, 404);
    const body = await req.json().catch(() => ({}));
    if (route === 'subscribe') {
      if (!validSub(body.subscription)) return json({ error: 'abonnement invalide' }, 400);
      const key = await subKey(body.subscription.endpoint);
      const prev = await s.get(key, { type: 'json' });
      const prefs = R.clean(body.prefs);
      await s.setJSON(key, { subscription: body.subscription, prefs, createdAt: prev?.createdAt || Date.now(), updatedAt: Date.now() });
      return json({ ok: true, created: !prev, reminders: prefs.reminders.filter((r) => r.on).length });
    }
    if (route === 'unsubscribe') {
      if (typeof body.endpoint !== 'string') return json({ error: 'endpoint manquant' }, 400);
      await s.delete(await subKey(body.endpoint));
      return json({ ok: true });
    }
    if (route === 'test') {
      if (typeof body.endpoint !== 'string') return json({ error: 'endpoint manquant' }, 400);
      const key = await subKey(body.endpoint);
      const sub = await s.get(key, { type: 'json' });
      if (!sub) return json({ error: 'abonnement inconnu' }, 404);
      const ok = await push({ key, ...sub }, { title: 'FORGE ⌚ Test réussi', body: 'Ta montre reçoit les rappels de FORGE, même app fermée.', tag: 'test', url: '#watch' }, s);
      return json({ ok });
    }
    return json({ error: 'introuvable' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: 'erreur serveur' }, 500);
  }
};

export const config = { path: '/api/*' };
