/* FORGE · Rappels partagés entre l'app (navigateur) et le serveur d'alertes (Netlify Functions).
   Un rappel : { id, on, title, body, at:'HH:MM' | every:N, from:'HH:MM', to:'HH:MM', days:[0..6], dates:{'AAAA-MM-JJ':{title,body}}, until:'AAAA-MM-JJ', url:'#page' }
   - slots()        : heures d'un rappel
   - due()          : rappels qui tombent entre deux instants, dans le fuseau de l'utilisateur (DST compris)
   - clean()        : validation stricte de ce qu'envoie le téléphone
   - ics()          : fichier calendrier (.ics) avec alarmes, que l'iPhone relaie à la montre */
(function (root) {
  'use strict';
  const HM = /^([01]\d|2[0-3]):[0-5]\d$/, DATE = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-z0-9_-]{1,24}$/;
  const toMin = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const toHM = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  const MAX_LOOKBACK_MS = 30 * 60e3;

  function slots(r) {
    if (r.every) {
      const out = [];
      for (let t = toMin(r.from || '09:00'); t <= toMin(r.to || '21:00'); t += Math.round(r.every * 60)) out.push(toHM(t));
      return out;
    }
    return r.at ? [r.at] : [];
  }

  const fmts = new Map();
  function localParts(ms, tz) {
    let f = fmts.get(tz);
    if (!f) {
      f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' });
      fmts.set(tz, f);
    }
    const o = {};
    for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
    return { date: `${o.year}-${o.month}-${o.day}`, hm: `${o.hour === '24' ? '00' : o.hour}:${o.minute}`, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
  }
  function validTz(tz) { try { if (typeof tz !== 'string' || !tz) return false; new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch (e) { return false; } }

  function messageFor(r, date) {
    if (r.dates && r.dates[date]) return { title: r.dates[date].title || r.title, body: r.dates[date].body || r.body };
    return { title: r.title, body: r.body };
  }
  function matches(r, p) {
    if (!r.on) return false;
    if (r.days && r.days.length && !r.days.includes(p.wd)) return false;
    if (r.until && p.date > r.until) return false;
    if (r.onlyDates && !(r.dates && r.dates[p.date])) return false;
    return slots(r).includes(p.hm);
  }
  /** Rappels dus dans ]fromMs, toMs] (fenêtre limitée à 30 min pour ne jamais rattraper une nuit entière). */
  function due(prefs, fromMs, toMs) {
    const tz = validTz(prefs.tz) ? prefs.tz : 'Europe/Paris';
    const start = Math.max(fromMs, toMs - MAX_LOOKBACK_MS);
    const out = [];
    for (let t = Math.floor(start / 60e3) * 60e3 + 60e3; t <= toMs; t += 60e3) {
      const p = localParts(t, tz);
      for (const r of prefs.reminders || []) {
        if (!matches(r, p)) continue;
        const m = messageFor(r, p.date);
        out.push({ id: r.id, title: m.title, body: m.body, url: r.url || '', at: t, date: p.date, hm: p.hm });
      }
    }
    return out;
  }

  const str = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '');
  function cleanOne(r) {
    if (!r || !ID.test(r.id)) return null;
    const o = { id: r.id, on: r.on !== false, title: str(r.title, 80) || 'FORGE', body: str(r.body, 220) };
    if (r.every) {
      o.every = Math.min(6, Math.max(0.5, +r.every || 2));
      o.from = HM.test(r.from) ? r.from : '09:00';
      o.to = HM.test(r.to) ? r.to : '21:00';
    } else if (HM.test(r.at)) o.at = r.at;
    else return null;
    if (Array.isArray(r.days)) o.days = [...new Set(r.days.map(Number).filter((d) => d >= 0 && d <= 6))];
    if (DATE.test(r.until)) o.until = r.until;
    if (r.onlyDates) o.onlyDates = true;
    if (typeof r.url === 'string' && /^#[a-z]{1,12}$/.test(r.url)) o.url = r.url;
    if (r.dates && typeof r.dates === 'object') {
      o.dates = {};
      Object.keys(r.dates).filter((d) => DATE.test(d)).sort().slice(0, 40).forEach((d) => { o.dates[d] = { title: str(r.dates[d].title, 80), body: str(r.dates[d].body, 220) }; });
    }
    return o;
  }
  function clean(p = {}) {
    return {
      tz: validTz(p.tz) ? p.tz : 'Europe/Paris',
      reminders: (Array.isArray(p.reminders) ? p.reminders : []).slice(0, 30).map(cleanOne).filter(Boolean),
    };
  }

  // ---------- Calendrier (RFC 5545) ----------
  const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  function fold(line) { // lignes de 75 octets maximum
    const out = []; let cur = '';
    for (const ch of line) {
      const next = cur + ch;
      if (new TextEncoder().encode(next).length > (out.length ? 74 : 75)) { out.push(cur); cur = ch; } else cur = next;
    }
    out.push(cur);
    return out.join('\r\n ');
  }
  const addDays = (d, n) => { const [y, m, dd] = d.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, dd + n)); return x.toISOString().slice(0, 10); };
  const wdOf = (d) => { const [y, m, dd] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd)).getUTCDay(); };
  const stamp = (d, hm) => `${d.replace(/-/g, '')}T${hm.replace(':', '')}00`;
  const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  /** Événements calendrier à partir des rappels : startDate = premier jour, nDays = durée couverte. */
  function events(reminders, startDate, nDays = 21) {
    const end = addDays(startDate, nDays - 1), evs = [];
    for (const r of reminders) {
      if (!r.on) continue;
      for (const hm of slots(r)) {
        if (r.dates && Object.keys(r.dates).length) {
          for (const d of Object.keys(r.dates).sort()) {
            if (d < startDate || d > end) continue;
            const m = messageFor(r, d);
            evs.push({ uid: `${r.id}-${d}-${hm}`, title: m.title, body: m.body, date: d, hm });
          }
          continue;
        }
        let first = startDate;
        if (r.days && r.days.length) { for (let i = 0; i < 7 && !r.days.includes(wdOf(first)); i++) first = addDays(first, 1); }
        const until = r.until && r.until < end ? r.until : end;
        if (first > until) continue;
        const rule = r.days && r.days.length && r.days.length < 7
          ? `FREQ=WEEKLY;BYDAY=${r.days.map((d) => BYDAY[d]).join(',')};UNTIL=${until.replace(/-/g, '')}T235959`
          : `FREQ=DAILY;UNTIL=${until.replace(/-/g, '')}T235959`;
        evs.push({ uid: `${r.id}-${hm}`, title: r.title, body: r.body, date: first, hm, rrule: rule });
      }
    }
    return evs;
  }
  function ics(reminders, startDate, nDays = 21, name = 'FORGE · Rappels') {
    const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FORGE//Coach poids du corps//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(name)}`];
    for (const e of events(reminders, startDate, nDays)) {
      const endHm = toHM(Math.min(23 * 60 + 59, toMin(e.hm) + 10));
      L.push('BEGIN:VEVENT', `UID:forge-${e.uid}@forge-coach`, `DTSTAMP:${now}`, `DTSTART:${stamp(e.date, e.hm)}`, `DTEND:${stamp(e.date, endHm)}`);
      if (e.rrule) L.push(`RRULE:${e.rrule}`);
      L.push(`SUMMARY:${esc(e.title)}`, `DESCRIPTION:${esc(e.body)}`, 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
    }
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }

  root.ForgeReminders = { slots, due, clean, ics, events, localParts, validTz, MAX_LOOKBACK_MS };
})(typeof window !== 'undefined' ? window : globalThis);
