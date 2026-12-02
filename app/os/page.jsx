import Workspace from './workspace';
import { signIn, signOut } from './actions';
import { osAuth } from './auth';
import { canAccessOS } from './auth-config';
import styles from './workspace.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'OS Gesti’AG', robots: { index: false, follow: false } };

export default async function OSPage({ searchParams }) {
  if (process.env.NODE_ENV === 'development' && process.env.GESTIAG_OS_DEMO === '1') return <Workspace />;

  const auth = await osAuth();
  const { data: { user } } = await auth.auth.getUser();
  if (canAccessOS(user)) return <Workspace signOutAction={signOut} account={{ email: user.email }} />;

  const { error } = await searchParams;
  return <main className={styles.signIn}>
    <section>
      <p>Gesti’AG OS</p>
      <h1>Connexion à l’espace équipe</h1>
      {error && <p role="alert">Connexion impossible. Vérifiez vos identifiants et votre accès auprès de Gesti’AG.</p>}
      <form action={signIn}>
        <label>Adresse e-mail<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
        <label>Mot de passe<input name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
        <button type="submit">Se connecter</button>
      </form>
      <a href="/">← Retour au site</a>
    </section>
  </main>;
}
