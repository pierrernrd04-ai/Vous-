import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../js/reminders.js';
const R = globalThis.ForgeReminders;

const at = (iso) => Date.parse(iso);

test('slots : heure fixe et intervalle', () => {
  assert.deepEqual(R.slots({ at: '18:30' }), ['18:30']);
  assert.deepEqual(R.slots({ every: 2, from: '09:00', to: '15:00' }), ['09:00', '11:00', '13:00', '15:00']);
});

test('due : rappel à 18:30 heure de Paris (UTC+1 en hiver)', () => {
  const prefs = { tz: 'Europe/Paris', reminders: [{ id: 'seance', on: true, at: '18:30', title: 'Séance', body: 'Go' }] };
  assert.equal(R.due(prefs, at('2026-11-30T17:28:00Z'), at('2026-11-30T17:29:00Z')).length, 0);
  const d = R.due(prefs, at('2026-11-30T17:29:00Z'), at('2026-11-30T17:30:00Z'));
  assert.equal(d.length, 1);
  assert.equal(d[0].hm, '18:30');
});

test('due : heure d\'été (UTC+2)', () => {
  const prefs = { tz: 'Europe/Paris', reminders: [{ id: 'eau', on: true, at: '09:00', title: 'Eau', body: '' }] };
  assert.equal(R.due(prefs, at('2026-07-01T06:59:00Z'), at('2026-07-01T07:00:00Z')).length, 1);
});

test('due : jours de la semaine, désactivé, date limite', () => {
  const r = { id: 'pesee', on: true, at: '07:15', days: [1], title: 'Pesée', body: '' };
  const prefs = { tz: 'Europe/Paris', reminders: [r] };
  assert.equal(R.due(prefs, at('2026-11-30T06:14:00Z'), at('2026-11-30T06:15:00Z')).length, 1); // lundi
  assert.equal(R.due(prefs, at('2026-12-01T06:14:00Z'), at('2026-12-01T06:15:00Z')).length, 0); // mardi
  r.on = false;
  assert.equal(R.due(prefs, at('2026-11-30T06:14:00Z'), at('2026-11-30T06:15:00Z')).length, 0);
  Object.assign(r, { on: true, until: '2026-11-29' });
  assert.equal(R.due(prefs, at('2026-11-30T06:14:00Z'), at('2026-11-30T06:15:00Z')).length, 0);
});

test('due : message propre à chaque jour du défi', () => {
  const prefs = { tz: 'Europe/Paris', reminders: [{ id: 'seance', on: true, at: '18:30', title: 'Séance', body: 'générique', dates: { '2026-11-30': { title: 'J2 · Dos en V', body: '20 × 3 min' } } }] };
  const [d] = R.due(prefs, at('2026-11-30T17:29:00Z'), at('2026-11-30T17:30:00Z'));
  assert.equal(d.title, 'J2 · Dos en V');
  const [g] = R.due(prefs, at('2026-12-01T17:29:00Z'), at('2026-12-01T17:30:00Z'));
  assert.equal(g.body, 'générique');
});

test('due : fenêtre limitée à 30 min (pas de rattrapage de toute la nuit)', () => {
  const prefs = { tz: 'UTC', reminders: [{ id: 'a', on: true, at: '01:00', title: 'A', body: '' }] };
  assert.equal(R.due(prefs, at('2026-11-30T00:00:00Z'), at('2026-11-30T08:00:00Z')).length, 0);
});

test('clean : rejette ce qui est invalide', () => {
  const c = R.clean({ tz: 'Mars/Olympus', reminders: [{ id: 'OK!', at: '10:00' }, { id: 'x', at: '25:00' }, { id: 'eau', every: 99, from: '08:00', to: '20:00', title: 'Eau'.repeat(50), url: 'javascript:alert(1)' }] });
  assert.equal(c.tz, 'Europe/Paris');
  assert.equal(c.reminders.length, 1);
  assert.equal(c.reminders[0].every, 6);
  assert.equal(c.reminders[0].title.length, 80);
  assert.equal(c.reminders[0].url, undefined);
});

test('ics : événements récurrents, datés et alarmes', () => {
  const txt = R.ics([
    { id: 'eau', on: true, every: 3, from: '09:00', to: '15:00', title: 'Eau, 250 ml', body: 'Bois; vite' },
    { id: 'seance', on: true, at: '18:30', title: 'Séance', body: '', dates: { '2026-11-30': { title: 'J2 · Dos', body: 'x' }, '2026-12-25': { title: 'hors période', body: '' } } },
    { id: 'pesee', on: true, at: '07:15', days: [1], title: 'Pesée', body: '' },
    { id: 'off', on: false, at: '07:00', title: 'Non', body: '' },
  ], '2026-11-29', 21);
  assert.match(txt, /^BEGIN:VCALENDAR\r\n/);
  assert.equal((txt.match(/BEGIN:VEVENT/g) || []).length, 3 + 1 + 1);
  assert.equal((txt.match(/BEGIN:VALARM/g) || []).length, 5);
  assert.match(txt, /SUMMARY:Eau\\, 250 ml/);
  assert.match(txt, /DESCRIPTION:Bois\\; vite/);
  assert.match(txt, /RRULE:FREQ=DAILY;UNTIL=20261219T235959/);
  assert.match(txt, /RRULE:FREQ=WEEKLY;BYDAY=MO;UNTIL=20261219T235959/);
  assert.match(txt, /DTSTART:20261130T070000|DTSTART:20261130T071500/);
  assert.doesNotMatch(txt, /hors période|SUMMARY:Non/);
  for (const line of txt.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
});
