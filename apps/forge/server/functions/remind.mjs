// Envoi des rappels, lancé chaque minute par Netlify.
// Fenêtre ]dernier passage, maintenant] (30 min maximum) : un passage manqué est rattrapé, jamais envoyé deux fois.
import { store, loadSubs, push } from '../lib/store.mjs';
import { R } from '../lib/rules.mjs';

export async function run(now = Date.now(), s = store(), send) {
  const hb = await s.get('heartbeat', { type: 'json' });
  const from = hb?.at && now - hb.at < R.MAX_LOOKBACK_MS ? hb.at : now - 60e3;
  let sent = 0;
  for (const sub of await loadSubs(s)) {
    const due = R.due(sub.prefs || {}, from, now);
    // plusieurs rappels dans la même minute : on garde le dernier de chaque type
    const byId = new Map(due.map((d) => [d.id, d]));
    for (const d of byId.values()) {
      if (await push(sub, { title: d.title, body: d.body, tag: d.id, url: d.url || '#home' }, s, send)) sent++;
    }
  }
  await s.setJSON('heartbeat', { at: now, sent: (hb?.sent || 0) + sent, last: sent });
  return sent;
}

export default async () => { await run(); };
export const config = { schedule: '* * * * *' };
