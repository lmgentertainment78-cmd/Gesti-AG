'use client';

import { useEffect, useState } from 'react';
import { email, officeInquiry } from '../site-navigation';
import { addDays, asDate, maxOfficeDays, parisToday, periodAvailable } from './dates';
import styles from './page.module.css';

const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeZone: 'UTC' });
const week = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];

function moveMonth(day, offset) {
  const date = asDate(day);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 10);
}

async function fetchDays(from, to, signal) {
  const response = await fetch('/api/office-availability?' + new URLSearchParams({ from, to }), { cache: 'no-store', signal });
  if (!response.ok) throw new Error('Calendrier indisponible');
  return new Set((await response.json()).available);
}

export function OfficeRequest() {
  const [month, setMonth] = useState('');
  const [calendar, setCalendar] = useState(null);
  const [selected, setSelected] = useState('');
  const [duration, setDuration] = useState(1);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState('');

  useEffect(() => { setMonth(parisToday().slice(0, 7) + '-01'); }, []);
  useEffect(() => {
    if (!month) return;
    const controller = new AbortController();
    fetchDays(month, addDays(moveMonth(month, 1), maxOfficeDays - 2), controller.signal)
      .then(days => { if (!controller.signal.aborted) setCalendar({ month, days }); })
      .catch(() => { if (!controller.signal.aborted) setCalendar({ month, days: null }); });
    return () => controller.abort();
  }, [month]);

  const loaded = calendar?.month === month;
  const days = loaded ? calendar.days : null;
  const valid = Boolean(days && selected && periodAvailable(days, selected, duration));
  const monthEnd = month ? moveMonth(month, 1) : '';
  const count = month ? asDate(addDays(monthEnd, -1)).getUTCDate() : 0;
  const blanks = month ? (asDate(month).getUTCDay() + 6) % 7 : 0;

  async function prepareRequest(event) {
    event.preventDefault();
    if (!valid || checking) return;
    const values = new FormData(event.currentTarget);
    const get = name => String(values.get(name) ?? '').trim();
    const end = addDays(selected, duration - 1);
    setChecking(true);
    setMessage('');
    setDraft('');
    try {
      const currentDays = await fetchDays(selected, end);
      if (!periodAvailable(currentDays, selected, duration)) {
        setCalendar({ month, days: new Set([...days].filter(day => day < selected || day > end || currentDays.has(day))) });
        setSelected('');
        setMessage('Une des dates sélectionnées est devenue indisponible. Choisissez une autre période.');
        return;
      }
      const body = [
        'Bonjour,', '', 'Je souhaite demander la location d’un bureau.', '',
        'Nom / entreprise : ' + get('name'),
        'Nombre de personnes : ' + get('people'),
        'Du : ' + shortDate.format(asDate(selected)),
        'Au : ' + shortDate.format(asDate(end)),
        ...(get('details') ? ['Précisions : ' + get('details')] : []), '', 'Merci.',
      ].join('\r\n');
      const mail = officeInquiry + '&body=' + encodeURIComponent(body);
      setDraft(mail);
      window.location.href = mail;
    } catch {
      setMessage('Impossible de vérifier les disponibilités. Réessayez ou contactez-nous directement.');
    } finally {
      setChecking(false);
    }
  }

  return <form className={styles.form} onSubmit={prepareRequest}>
    <label>Nom ou entreprise <input name="name" autoComplete="name" required maxLength={120} /></label>
    <div className={styles.fields}>
      <label>Nombre de personnes <input name="people" type="number" min="1" step="1" required /></label>
      <label>Nombre de jours consécutifs <input type="number" min="1" max={maxOfficeDays} step="1" required
        value={Number.isNaN(duration) ? '' : duration} disabled={checking}
        onChange={event => { setDuration(event.target.valueAsNumber); setMessage(''); }} /></label>
    </div>
    <fieldset className={styles.calendar} disabled={checking}>
      <legend>Dates souhaitées</legend>
      {month && <>
        <div className={styles.calendarHeader}>
          <button type="button" aria-label="Mois précédent" disabled={month <= parisToday().slice(0, 7) + '-01'}
            onClick={() => { setMonth(moveMonth(month, -1)); setSelected(''); setMessage(''); }}>←</button>
          <strong aria-live="polite">{monthFormat.format(asDate(month))}</strong>
          <button type="button" aria-label="Mois suivant" disabled={moveMonth(month, 2) > addDays(parisToday(), 365)}
            onClick={() => { setMonth(moveMonth(month, 1)); setSelected(''); setMessage(''); }}>→</button>
        </div>
        <div className={styles.calendarGrid}>
          {week.map(label => <span key={label} aria-hidden="true">{label}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={'blank-' + i} aria-hidden="true" />)}
          {Array.from({ length: count }, (_, i) => {
            const day = addDays(month, i);
            const available = Boolean(days && periodAvailable(days, day, duration));
            return <button key={day} type="button" disabled={!available} aria-pressed={valid && selected === day}
              aria-label={dayFormat.format(asDate(day)) + (available ? '' : ', indisponible')}
              onClick={() => { setSelected(day); setMessage(''); }}>{i + 1}</button>;
          })}
        </div>
      </>}
      <p className={styles.calendarNote} aria-live="polite">
        {!loaded ? 'Chargement des disponibilités…' : !days ? 'Calendrier indisponible. Contactez Gesti’AG par e-mail.'
          : !days.size ? 'Aucune disponibilité publiée pour cette période.'
          : valid ? 'Du ' + shortDate.format(asDate(selected)) + ' au ' + shortDate.format(asDate(addDays(selected, duration - 1)))
          : 'Les dates grisées ne peuvent pas être sélectionnées pour la durée choisie.'}
      </p>
    </fieldset>
    <label>Précisions <textarea name="details" rows={3} maxLength={500} /></label>
    <button className="button" type="submit" disabled={!valid || checking}>{checking ? 'Vérification…' : 'Préparer ma demande par e-mail ↗'}</button>
    <small>Votre messagerie s’ouvrira avec le message prérempli. Gesti’AG vous confirmera la réservation après échange.</small>
    {message && <p role="status">{message}</p>}
    {draft && <a href={draft}>Rouvrir la demande dans ma messagerie ↗</a>}
    <a href={officeInquiry}>Contacter Gesti’AG à {email}</a>
  </form>;
}
