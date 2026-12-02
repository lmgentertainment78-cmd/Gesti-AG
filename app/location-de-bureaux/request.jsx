'use client';

import { useState } from 'react';
import { email, officeInquiry } from '../site-navigation';
import styles from './page.module.css';

export function OfficeRequest() {
  const [prepared, setPrepared] = useState(false);

  function prepareRequest(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const get = name => String(values.get(name) ?? '').trim();
    const date = get('date');
    const body = [
      'Bonjour,', '', 'Je souhaite connaître les disponibilités pour la location d’un bureau.', '',
      'Nom / entreprise : ' + get('name'),
      'Nombre de personnes : ' + get('people'),
      ...(date ? ['Date souhaitée : ' + date.split('-').reverse().join('/')] : []),
      'Durée ou période souhaitée : ' + get('duration'),
      ...(get('details') ? ['Précisions : ' + get('details')] : []), '', 'Merci.',
    ].join('\r\n');
    setPrepared(true);
    window.location.href = officeInquiry + '&body=' + encodeURIComponent(body);
  }

  return <form className={styles.form} onSubmit={prepareRequest}>
    <label>Nom ou entreprise <input name="name" autoComplete="name" required maxLength={120} /></label>
    <div className={styles.fields}>
      <label>Date souhaitée <input name="date" type="date" /></label>
      <label>Nombre de personnes <input name="people" type="number" min="1" step="1" required /></label>
    </div>
    <label>Durée ou période souhaitée <input name="duration" required maxLength={120} /></label>
    <label>Précisions <textarea name="details" rows={3} maxLength={500} /></label>
    <button className="button" type="submit">Préparer ma demande par e-mail ↗</button>
    <small>Votre messagerie s’ouvrira avec le message prérempli. Vous pourrez le relire avant l’envoi.</small>
    {prepared && <p role="status">Si votre messagerie ne s’ouvre pas, écrivez à <a href={officeInquiry}>{email}</a>.</p>}
  </form>;
}
