import './release.css';
import Link from 'next/link';
import { signOut } from '../actions';
import { requireGestiagTeam } from '../data';
import { gestiagModules, moduleHref } from '../modules';
import styles from '../workspace.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'OS Gesti’AG', robots: { index: false, follow: false } };

export default async function TeamLayout({ children }) {
  const { user } = await requireGestiagTeam();
  const admin = user.app_metadata?.gestiag_os_admin === true;
  return <div className={styles.workspace}>
    <aside className={styles.sidebar}>
      <strong>Gesti’AG <span>OS</span></strong>
      <nav aria-label="Rubriques Gesti’AG">
        <Link href="/os/tableau-de-bord">Accueil</Link>
        <details><summary>Clients</summary>
          <Link href="/os/clients">Tous les clients</Link>
          <Link href="/os/clients/objectifs">Objectifs</Link>
          <Link href="/os/clients/validations">Validations</Link>
        </details>
        {Object.entries(gestiagModules).filter(([id]) => admin || !['finance', 'administration'].includes(id)).map(([id, module]) =>
          <details key={id}><summary>{module.title}</summary>
            {Object.entries(module.views).map(([view, item]) =>
              <Link key={view} href={moduleHref(id, view)}>{item.label}</Link>)}
          </details>)}
      </nav>
      <section className={styles.profile} aria-label="Compte connecté">
        <h2>Compte connecté</h2>
        <div className={styles.profileIdentity}><span className={styles.avatar} aria-hidden="true">{(user.email ?? 'G').slice(0, 1).toUpperCase()}</span>
          <div><strong>{admin ? 'Administration' : 'Profil équipe'}</strong><p>{user.email}</p></div>
        </div>
        <form action={signOut}><button type="submit">Déconnexion</button></form>
      </section>
    </aside>
    <main className={styles.releaseMain}>{children}</main>
  </div>;
}
