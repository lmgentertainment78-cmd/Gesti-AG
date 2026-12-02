'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './workspace.module.css';

const companies = [
  { id: 'atelier', name: 'Atelier Horizon', contact: 'Camille Martin', procedure: 'Ouvrir la boîte partagée, relever les demandes en attente et noter la prochaine action pour chacune.' },
  { id: 'studio', name: 'Studio Rivage', contact: 'Alex Dupont', procedure: 'Vérifier les documents reçus et signaler les éléments manquants au contact de l’entreprise.' },
];
const internalProject = { id: 'gestiag-interne', name: 'Organisation interne', contact: 'Équipe Gesti’AG', procedure: '' };
const subjects = [...companies, internalProject];
const modules = [
  ['dashboard', 'Accueil'],
  ['companies', 'Clients'],
  ['projects', 'Projets'],
  ['finance', 'Finance et juridique'],
  ['communication', 'Communication'],
  ['admin', 'Administration'],
];
const shortcuts = {
  dashboard: [['dashboard', 'Vue d’ensemble'], ['priorities', 'Priorités'], ['review', 'Revue hebdomadaire']],
  companies: [['companies', 'Tous les clients']],
  projects: [['projects', 'Vue des projets'], [internalProject.id, 'Organisation interne'], ['tasks', 'Toutes les tâches'], ['calendar', 'Calendrier']],
  finance: [['finance', 'Suivi financier et juridique']],
  communication: [['communication', 'Centre de communication']],
  admin: [['admin', 'Organisation de l’équipe'], ['procedures', 'Procédures']],
};
const viewNames = Object.fromEntries(Object.values(shortcuts).flat());
const sectionByView = Object.fromEntries(Object.entries(shortcuts)
  .flatMap(([section, links]) => links.map(([view]) => [view, section])));

function osHref(view, filter = 'all') {
  const params = new URLSearchParams();
  if (view !== 'dashboard') params.set('vue', view);
  if (filter !== 'all') params.set('filtre', filter);
  const query = params.toString();
  return query ? '/os?' + query : '/os';
}

const filters = [['all', 'Toutes'], ['today', 'Aujourd’hui'], ['overdue', 'En retard'], ['mine', 'Attribuées à Olivia']];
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

export default function Workspace({ signOutAction, account }) {
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState('');
  const router = useRouter();
  const search = useSearchParams();
  const requestedView = search.get('vue');
  const view = Object.hasOwn(viewNames, requestedView) || subjects.some(item => item.id === requestedView)
    ? requestedView : 'dashboard';
  const requestedFilter = search.get('filtre');
  const filter = filters.some(([id]) => id === requestedFilter) ? requestedFilter : 'all';
  const [menuOverride, setMenuOverride] = useState(null);
  const [mode, setMode] = useState('list');
  const [query, setQuery] = useState('');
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

  const company = subjects.find(item => item.id === view);
  const activeSection = sectionByView[view] ?? 'companies';
  const expandedSection = menuOverride ?? activeSection;
  const sectionName = modules.find(([id]) => id === activeSection)?.[1];
  const title = company?.name ?? viewNames[view];
  const focused = tasks.find(task => task.id === selected);
  const focusedCompany = subjects.find(item => item.id === focused?.company);
  const openTasks = tasks.filter(task => task.status !== 'Terminé');
  const todayTasks = openTasks.filter(task => task.due === day);
  const overdueTasks = openTasks.filter(task => task.due && task.due < day);
  const visible = tasks.filter(task => (!company || task.company === company.id) &&
    (filter === 'today' ? task.due === day
      : filter === 'overdue' ? overdueTasks.includes(task)
      : filter === 'mine' ? task.owner === 'Olivia' && task.status !== 'Terminé' : true));
  const scheduled = openTasks.filter(task => task.due).sort((a, b) => a.due.localeCompare(b.due));
  const taskView = view === 'tasks' || Boolean(company);

  function chooseView(next, nextFilter = 'all') {
    setSelected(null);
    setMenuOverride(null);
    router.push(osHref(next, nextFilter), { scroll: false });
  }

  function updateTask(patch) {
    setTasks(current => current.map(task => task.id === selected ? { ...task, ...patch } : task));
  }

  function submitTask(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (company.id !== internalProject.id && event.nativeEvent.submitter?.value === 'template') {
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

  const term = query.trim().toLocaleLowerCase('fr');
  const searchResults = term ? [
    ...Object.entries(viewNames).map(([id, label]) => ({ id, label, open: () => chooseView(id) })),
    ...subjects.map(({ id, name }) => ({ id, label: name, open: () => chooseView(id) })),
    ...tasks.map(task => ({ id: task.id, label: task.title, open: () => openTask(task) })),
  ].filter(result => result.label.toLocaleLowerCase('fr').includes(term)).slice(0, 6) : [];

  function openTask(task) {
    chooseView('tasks');
    setSelected(task.id);
  }

  function taskList(items, selectTask = openTask) {
    if (!items.length) return <p>Aucune tâche à afficher.</p>;
    return <ul className={styles.rows}>{items.map(task => <li key={task.id}>
      <button type="button" onClick={() => selectTask(task)}>
        <strong>{task.title}</strong>
        <span>{subjects.find(item => item.id === task.company)?.name}</span>
        <span>{task.status}</span>
        <span>{task.due ? <time dateTime={task.due}>{task.due.split('-').reverse().join('/')}</time> : 'Sans échéance'}</span>
      </button>
    </li>)}</ul>;
  }

  return <main className={styles.workspace}>
    <aside className={styles.sidebar}>
      <strong>Gesti’AG <span>OS</span></strong>
      <div className={styles.workspaceSearch}>
        <input type="search" aria-label="Rechercher dans l’OS" placeholder="Rechercher dans l’OS…" value={query} onChange={event => setQuery(event.target.value)} />
        {term && <ul aria-label="Résultats de recherche">
          {searchResults.map(result => <li key={result.id}><button type="button" onClick={() => { result.open(); setQuery(''); }}>{result.label}</button></li>)}
          {!searchResults.length && <li>Aucun résultat</li>}
        </ul>}
      </div>
      <nav aria-label="Modules de l’espace équipe">
        {modules.map(([id, label]) => <div key={id} className={styles.navGroup}>
          <button type="button" aria-expanded={expandedSection === id} aria-controls={'os-nav-' + id}
            data-active={activeSection === id} onClick={() => setMenuOverride(expandedSection === id ? '' : id)}>
            {label}<span aria-hidden="true">{expandedSection === id ? '⌄' : '›'}</span>
          </button>
          <ul id={'os-nav-' + id} hidden={expandedSection !== id}>{shortcuts[id].map(([key, name]) =>
            <li key={key}><Link href={osHref(key)} scroll={false} aria-current={view === key ? 'page' : undefined}
              onClick={() => { setSelected(null); setMenuOverride(null); }}>{name}</Link></li>)}</ul>
        </div>)}
      </nav>
      <section className={styles.profile} aria-label="Compte connecté">
        <h2>Compte connecté</h2>
        <div className={styles.profileIdentity}>
          <span className={styles.avatar} aria-hidden="true">{(account?.email || 'G').slice(0, 1).toUpperCase()}</span>
          <div><strong>Profil équipe</strong><p>{account?.email || 'Compte de démonstration'}</p></div>
        </div>
        {signOutAction && <form action={signOutAction}><button type="submit">Déconnexion</button></form>}
      </section>
    </aside>
    <div className={styles.content}>
      <header className={styles.heading}>
        <div>
          <p>{view === 'dashboard' ? 'Pilotage Gesti’AG' : 'Espace équipe / ' + sectionName}</p>
          <h1>{view === 'dashboard' ? 'Vue d’ensemble' : title}</h1>
          {view === 'dashboard' && day && <time dateTime={day}>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeZone: 'Europe/Paris' }).format(new Date(day + 'T12:00:00Z'))}</time>}
          {company && <p>Contact référent · {company.contact}</p>}
          <p className={styles.demo}>Données fictives · enregistrées dans ce navigateur</p>
        </div>
        {view === 'dashboard' && <div className={styles.moduleActions}>
          <button type="button" onClick={() => chooseView('projects')}>Voir les projets</button>
          <button type="button" onClick={() => chooseView(internalProject.id)}>Organisation interne</button>
          <button type="button" onClick={() => chooseView('calendar')}>Voir le calendrier</button>
        </div>}
      </header>
      {storageError && <p role="status">Le stockage du navigateur est indisponible. Les modifications restent dans cette session.</p>}
      {ready && view === 'dashboard' && <>
        <div className={styles.metrics}>
          {[
            ['Clients', companies.length, () => chooseView('companies')],
            ['Tâches ouvertes', openTasks.length, () => chooseView('tasks')],
            ['À traiter aujourd’hui', todayTasks.length, () => chooseView('tasks', 'today')],
            ['En retard', overdueTasks.length, () => chooseView('priorities')],
          ].map(([label, count, onClick]) => <button type="button" key={label} onClick={onClick}><strong>{count}</strong><span>{label}</span></button>)}
        </div>
        <section className={styles.review}>
          <div><h2>Préparer la revue d’équipe</h2><p>{todayTasks.length} à traiter aujourd’hui · {overdueTasks.length} en retard</p></div>
          <Link href={osHref('review')}>Ouvrir la revue →</Link>
        </section>
        <div className={styles.dashboardGrid}>
          <section className={styles.panel}><h2>À traiter maintenant</h2>{taskList([...overdueTasks, ...todayTasks])}</section>
          <section className={styles.panel}><h2>Prochaines échéances</h2>{taskList(scheduled.filter(task => task.due > day).slice(0, 5))}</section>
        </div>
      </>}
      {ready && view === 'priorities' && <>
        <section className={styles.panel}><h2>Tâches en retard</h2>{taskList(overdueTasks)}</section>
        <section className={styles.panel}><h2>À traiter aujourd’hui</h2>{taskList(todayTasks)}</section>
      </>}
      {ready && view === 'review' && <>
        <section className={styles.panel}><h2>Retards à examiner</h2>{taskList(overdueTasks)}</section>
        <section className={styles.panel}><h2>Échéances des sept prochains jours</h2>{taskList(scheduled.filter(task =>
          task.due >= day && Date.parse(task.due) - Date.parse(day) < 7 * 86400000))}</section>
      </>}
      {view === 'companies' && <div className={styles.metrics}>
        {companies.map(item => <button type="button" key={item.id} onClick={() => chooseView(item.id)}>
          <strong>{item.name}</strong><span>{item.contact} · {openTasks.filter(task => task.company === item.id).length} tâche(s) ouverte(s)</span>
        </button>)}
      </div>}
      {view === 'projects' && <section className={styles.panel}>
        <h2>Travail interne de Gesti’AG</h2>
        <div className={styles.moduleActions}>
          <button type="button" onClick={() => chooseView(internalProject.id)}>Organisation interne</button>
          <button type="button" onClick={() => chooseView('tasks')}>Toutes les tâches</button>
          <button type="button" onClick={() => chooseView('calendar')}>Calendrier des échéances</button>
        </div>
      </section>}
      {view === 'finance' && <section className={styles.panel}>
        <h2>Suivi financier et juridique de Gesti’AG</h2>
        <p>Les devis, factures et contrats seront accessibles ici une fois ce module configuré.</p>
      </section>}
      {view === 'communication' && <section className={styles.panel}>
        <h2>Communication de Gesti’AG</h2>
        <p>Le planning éditorial et les campagnes seront accessibles ici une fois ce module configuré.</p>
      </section>}
      {view === 'admin' && <section className={styles.panel}>
        <h2>Organisation de l’équipe</h2>
        <div className={styles.moduleActions}>
          <button type="button" onClick={() => chooseView('procedures')}>Consulter les procédures</button>
        </div>
      </section>}
      {ready && view === 'calendar'  && <section className={styles.panel}><h2>Agenda des échéances</h2>{taskList(scheduled)}</section>}
      {view === 'procedures' && <section className={styles.panel}><h2>Procédures par entreprise</h2>
        {companies.map(item => <details key={item.id}><summary>{item.name}</summary><p>{item.procedure}</p></details>)}
      </section>}
      {company && ready && <form className={styles.add} onSubmit={submitTask}>
        <label>Titre de la tâche<input name="title" required maxLength={120} /></label>
        <label>Échéance<input name="due" type="date" defaultValue={day} /></label>
        <button type="submit">Ajouter une tâche</button>
        {company.id !== internalProject.id && <button type="submit" value="template" formNoValidate>Créer depuis le modèle quotidien</button>}
      </form>}
      {taskView && <>
      <div className={styles.toolbar}>
        <label>Filtrer les tâches <select value={filter} onChange={event => chooseView(view, event.target.value)}>
          {filters.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
        <div aria-label="Affichage des tâches">
          <button type="button" aria-pressed={mode === 'list'} onClick={() => setMode('list')}>Liste</button>
          <button type="button" aria-pressed={mode === 'board'} onClick={() => setMode('board')}>Tableau</button>
        </div>
      </div>
      {ready && mode === 'list' && <section className={styles.panel}>{taskList(visible, task => setSelected(task.id))}</section>}
      {mode === 'board' && <div className={styles.board} aria-busy={!ready}>
        {statuses.map(status => <section key={status} className={styles.column}>
          <h2>{status}</h2>
          {visible.filter(task => task.status === status).map(task => <button type="button" key={task.id}
            className={styles.card} aria-pressed={selected === task.id} onClick={() => setSelected(task.id)}>
            <strong>{task.title}</strong>
            <span>{subjects.find(item => item.id === task.company)?.name} · {task.owner}</span>
            {task.steps.length > 0 && <span>{task.steps.filter(step => step.done).length}/{task.steps.length} étapes</span>}
          </button>)}
        </section>)}
      </div>}
      {ready && mode === 'board' && !visible.length && <p>Aucune tâche dans cette vue.</p>}
      </>}
      {taskView && focused && (!company || focused.company === company.id) && <section className={styles.detail} aria-labelledby="task-detail">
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
