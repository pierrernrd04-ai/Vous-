// Stockage (Netlify Blobs) et envoi Web Push (VAPID) du service de rappels FORGE.
import { getStore } from '@netlify/blobs';
import webpush from 'web-push';

const env = (k) => (globalThis.Netlify?.env?.get(k) ?? process.env[k]);
export const APP_URL = env('APP_URL') || 'https://forge-coach-21j.netlify.app';
// Les tests remplacent le stockage par un double en mémoire.
export const store = () => globalThis.__FORGE_STORE__ || getStore({ name: 'forge', consistency: 'strong' });

// Clés VAPID générées au premier démarrage et gardées dans Blobs : la clé privée ne quitte jamais Netlify.
let keysPromise = null;
export function vapidKeys(s = store()) {
  if (!keysPromise) {
    keysPromise = (async () => {
      const pub = env('VAPID_PUBLIC_KEY'), priv = env('VAPID_PRIVATE_KEY');
      if (pub && priv) return { publicKey: pub, privateKey: priv };
      let k = await s.get('vapid', { type: 'json' });
      if (!k) {
        await s.setJSON('vapid', webpush.generateVAPIDKeys(), { onlyIfNew: true });
        k = await s.get('vapid', { type: 'json' });
      }
      return k;
    })().catch((e) => { keysPromise = null; throw e; });
  }
  return keysPromise;
}
export const publicKey = async (s) => (await vapidKeys(s)).publicKey;

export async function subKey(endpoint) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  return 'sub/' + [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}
export async function loadSubs(s = store()) {
  const { blobs } = await s.list({ prefix: 'sub/' });
  const out = await Promise.all(blobs.map(async (b) => ({ key: b.key, ...(await s.get(b.key, { type: 'json' })) })));
  return out.filter((x) => x.subscription?.endpoint);
}
/** Envoie une notification ; supprime l'abonnement expiré. Renvoie true si le service push l'a acceptée. */
export async function push(sub, payload, s = store(), send = webpush.sendNotification.bind(webpush)) {
  try {
    const k = await vapidKeys(s);
    await send(sub.subscription, JSON.stringify(payload), {
      vapidDetails: { subject: env('VAPID_SUBJECT') || APP_URL, publicKey: k.publicKey, privateKey: k.privateKey },
      TTL: 1800, urgency: 'high', topic: payload.tag ? String(payload.tag).slice(0, 32).replace(/[^A-Za-z0-9_-]/g, '') : undefined,
    });
    return true;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) await s.delete(sub.key);
    else console.error('push', e.statusCode, e.body || e.message);
    return false;
  }
}
