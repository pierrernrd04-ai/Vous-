import { test } from 'node:test';
import assert from 'node:assert/strict';

// Double en mémoire de Netlify Blobs
class Mem {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? structuredClone(this.m.get(k)) : null; }
  async setJSON(k, v, o = {}) { if (o.onlyIfNew && this.m.has(k)) return; this.m.set(k, structuredClone(v)); }
  async delete(k) { this.m.delete(k); }
  async list({ prefix }) { return { blobs: [...this.m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; }
}
globalThis.__FORGE_STORE__ = new Mem();
const { default: api } = await import('../functions/api.mjs');
const { run } = await import('../functions/remind.mjs');

const sub = { endpoint: 'https://web.push.apple.com/abc', keys: { p256dh: 'BPx', auth: 'au' } };
const post = (path, body) => api(new Request('https://x.test/api/' + path, { method: 'POST', body: JSON.stringify(body) }));

test('vapid : génère et garde une paire de clés', async () => {
  const r = await (await api(new Request('https://x.test/api/vapid'))).json();
  assert.ok(r.publicKey.length > 40);
  const r2 = await (await api(new Request('https://x.test/api/vapid'))).json();
  assert.equal(r2.publicKey, r.publicKey);
});

test('subscribe puis envoi planifié, une seule fois', async () => {
  const res = await (await post('subscribe', { subscription: sub, prefs: { tz: 'Europe/Paris', reminders: [{ id: 'seance', at: '18:30', title: 'Séance', body: 'Go' }, { id: 'eau', every: 2, from: '09:00', to: '21:00', title: 'Eau', body: '' }] } })).json();
  assert.equal(res.ok, true);
  assert.equal(res.reminders, 2);
  const sent = [];
  const send = async (s, payload) => { sent.push(JSON.parse(payload)); };
  const t0 = Date.parse('2026-11-30T17:29:00Z');
  await run(t0, globalThis.__FORGE_STORE__, send);
  await run(t0 + 60e3, globalThis.__FORGE_STORE__, send); // 18:30 Paris
  await run(t0 + 120e3, globalThis.__FORGE_STORE__, send);
  assert.deepEqual(sent.map((p) => p.tag), ['seance']);
  assert.equal(sent[0].title, 'Séance');
});

test('un passage manqué est rattrapé', async () => {
  const sent = [];
  const send = async (s, payload) => { sent.push(JSON.parse(payload)); };
  const t = Date.parse('2026-11-30T19:55:00Z');
  await run(t, globalThis.__FORGE_STORE__, send);             // 20:55 à Paris
  await run(t + 15 * 60e3, globalThis.__FORGE_STORE__, send); // 21:10 : 15 min sans passage, le rappel de 21:00 part quand même
  assert.deepEqual(sent.map((p) => p.tag), ['eau']);
});

test('abonnement expiré supprimé (410)', async () => {
  await post('subscribe', { subscription: sub, prefs: { tz: 'Europe/Paris', reminders: [{ id: 'dodo', at: '23:00', title: 'Dodo', body: '' }] } });
  const send = async () => { const e = new Error('gone'); e.statusCode = 410; throw e; };
  await run(Date.parse('2026-11-30T21:59:00Z'), globalThis.__FORGE_STORE__, send);
  await run(Date.parse('2026-11-30T22:00:00Z'), globalThis.__FORGE_STORE__, send); // 23:00 Paris
  const subs = await globalThis.__FORGE_STORE__.list({ prefix: 'sub/' });
  assert.equal(subs.blobs.length, 0);
});

test('ics : lien https servi en text/calendar', async () => {
  const p = Buffer.from(JSON.stringify({ tz: 'Europe/Paris', start: '2026-11-29', reminders: [{ id: 'seance', at: '18:30', title: 'Séance', body: '' }] })).toString('base64url');
  const r = await api(new Request('https://x.test/api/ics?p=' + p));
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/calendar/);
  assert.match(await r.text(), /SUMMARY:Séance/);
});

test('entrées invalides refusées', async () => {
  assert.equal((await post('subscribe', { subscription: { endpoint: 'http://evil' } })).status, 400);
  assert.equal((await api(new Request('https://x.test/api/ics?p=%%%'))).status, 400);
  assert.equal((await post('test', { endpoint: 'https://inconnu' })).status, 404);
});
