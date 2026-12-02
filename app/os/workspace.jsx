'use client';

import { useEffect, useState } from 'react';
import styles from './workspace.module.css';

const companies = [
  { id: 'atelier', name: 'Atelier Horizon', contact: 'Camille Martin', procedure: 'Ouvrir la boîte partagée, relever les demandes en attente et noter la prochaine action pour chacune.' },
  { id: 'studio', name: 'Studio Rivage', contact: 'Alex Dupont', procedure: 'Vérifier les documents reçus et signaler les éléments manquants au contact de l’entreprise.' },
];
const statuses = ['À faire', 'En cours', 'Terminé'];
const teammates = ['Olivia', 'Équipe'];
const storageKey = 'gestiag-os-demo-v1';

function dateKey() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
}

function createTask(company, title, due, steps = []) {
  return { id: crypto.randomUUID(), company, title, due, steps: steps.map(text => ({ text, done: false })), status: statuses[0], owner: teammates[0] };
}

function dailyTask(company, day) {
  return {
    ...createTask(company, 'Vérifier les demandes en attente', day, [
      'Ouvrir la boîte partagée', 'Repérer les demandes en attente', 'Noter les prochaines actions',
    ]),
    occurrence: day,
    procedure: true,
  };
}

function addDailyTasks(tasks, day) {
  return [...tasks, ...companies.flatMap(({ id }) =>
    tasks.some(task => task.company === id && task.occurrence === day) ? [] : [dailyTask(id, day)]
  )];
}

export default function Workspace({ signOutAction }) {
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState('');
  const [view, setView] = useState('today');
  const [selected, setSelected] = useState(null);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const today = dateKey();
    setDay(today);
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      setTasks(addDailyTasks(Array.isArray(saved) ? saved : [], today));
    } catch {
      setStorageError(true);
      setTasks(addDailyTasks([], today));
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || storageError) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
    } catch {
      setStorageError(true);
    }
  }, [tasks, ready, storageError]);

  useEffect(() => {
    if (!ready) return;
    function refreshDay() {
      const today = dateKey();
      if (today !== day) {
        setDay(today);
        setTasks(current => addDailyTasks(current, today));
      }
    }
    window.addEventListener('focus', refreshDay);
    const timer = window.setInterval(refreshDay, 60_000);
    return () => {
      window.removeEventListener('focus', refreshDay);
      window.clearInterval(timer);
    };
  }, [ready, day]);

  const company = companies.find(item => item.id === view);
  const focused = tasks.find(task => task.id === selected);
  const focusedCompany = companies.find(item => item.id === focused?.company);
  const visible = tasks.filter(task => company ? task.company === company.id
    : view === 'overdue' ? Boolean(task.due && task.due < day && task.status !== 'Terminé')
    : view === 'mine' ? task.owner === 'Olivia' && task.status !== 'Terminé'
    : task.due === day);

  function chooseView(next) {
    setView(next);
    setSelected(null);
  }

  function updateTask(patch) {
    setTasks(current => current.map(task => task.id === selected ? { ...task, ...patch } : task));
  }

  function submitTask(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (event.nativeEvent.submitter?.value === 'template') {
      const occurrence = String(values.get('due')) || day;
      const task = tasks.find(item => item.company === company.id && item.occurrence === occurrence)
        ?? dailyTask(company.id, occurrence);
      setTasks(current => current.some(item => item.id === task.id) ? current : [...current, task]);
      setSelected(task.id);
      return;
    }
    const title = String(values.get('title')).trim();
    if (!title) return;
    const task = createTask(company.id, title, String(values.get('due')));
    setTasks(current => [...current, task]);
    setSelected(task.id);
    form.reset();
  }

  return <main className={styles.workspace}>
    <aside className={styles.sidebar}>
      <strong>Gesti’AG <span>OS</span></strong>
      <nav aria-label="Vues de travail">
        {[['today', 'Aujourd’hui'], ['overdue', 'En retard'], ['mine', 'Mes tâches']].map(([id, label]) =>
          <button key={id} type="button" aria-pressed={view === id} onClick={() => chooseView(id)}>{label}</button>)}
      </nav>
      {signOutAction && <form action={signOutAction}><button type="submit">Se déconnecter</button></form>}
      <h2>Entreprises</h2>
      <nav aria-label="Entreprises clientes">
        {companies.map(item => <button key={item.id} type="button" aria-pressed={view === item.id}
          onClick={() => chooseView(item.id)}>{item.name}</button>)}
      </nav>
    </aside>
    <div className={styles.content}>
      <header className={styles.heading}>
        <p>Démo · données fictives, enregistrées dans ce navigateur</p>
        <h1>{company?.name ?? ({ today: 'Aujourd’hui', overdue: 'En retard', mine: 'Mes tâches' })[view]}</h1>
        {company && <p>Contact référent · {company.contact}</p>}
      </header>
      {storageError && <p role="status">Le stockage du navigateur est indisponible. Les modifications restent dans cette session.</p>}
      {company && ready && <form className={styles.add} onSubmit={submitTask}>
        <label>Titre de la tâche<input name="title" required maxLength={120} /></label>
        <label>Échéance<input name="due" type="date" defaultValue={day} /></label>
        <button type="submit">Ajouter une tâche</button>
        <button type="submit" value="template" formNoValidate>Créer depuis le modèle quotidien</button>
      </form>}
      <div className={styles.board} aria-busy={!ready}>
        {statuses.map(status => <section key={status} className={styles.column}>
          <h2>{status}</h2>
          {visible.filter(task => task.status === status).map(task => <button type="button" key={task.id}
            className={styles.card} aria-pressed={selected === task.id} onClick={() => setSelected(task.id)}>
            <strong>{task.title}</strong>
            <span>{companies.find(item => item.id === task.company)?.name} · {task.owner}</span>
            {task.steps.length > 0 && <span>{task.steps.filter(step => step.done).length}/{task.steps.length} étapes</span>}
          </button>)}
        </section>)}
      </div>
      {ready && !visible.length && <p>Aucune tâche dans cette vue.</p>}
      {focused && <section className={styles.detail} aria-labelledby="task-detail">
        <h2 id="task-detail">{focused.title}</h2>
        <div className={styles.fields}>
          <label>Statut<select value={focused.status} onChange={event => updateTask({ status: event.target.value })}>
            {statuses.map(status => <option key={status}>{status}</option>)}
          </select></label>
          <label>Responsable<select value={focused.owner} onChange={event => updateTask({ owner: event.target.value })}>
            {teammates.map(name => <option key={name}>{name}</option>)}
          </select></label>
          <label>Échéance<input type="date" value={focused.due} onChange={event => updateTask({ due: event.target.value })} /></label>
        </div>
        {!!focused.steps.length && <fieldset className={styles.checklist}>
          <legend>Checklist</legend>
          {focused.steps.map((step, index) => <label key={step.text}>
            <input type="checkbox" checked={step.done} onChange={event =>
              updateTask({ steps: focused.steps.map((item, i) => i === index ? { ...item, done: event.target.checked } : item) })}
            /> {step.text}</label>)}
        </fieldset>}
        {focused.procedure && <details><summary>Voir la procédure</summary><p>{focusedCompany.procedure}</p></details>}
      </section>}
    </div>
  </main>;
}
