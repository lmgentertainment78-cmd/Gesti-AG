import { Header, Footer } from '../site-chrome';
import { email } from '../site-navigation';
import styles from './page.module.css';

export const metadata = {
  title: 'Gestion administrative externalisée | Gesti’AG',
  description: 'Gesti’AG accompagne les TPE, PME et indépendants dans leur gestion administrative, sur site ou à distance.',
};

const request = 'mailto:' + email + '?subject=' + encodeURIComponent('Demande de devis – Gestion administrative');

const services = [
  ['Courrier et documents', 'Gestion des e-mails et du courrier, classement, numérisation et archivage.'],
  ['Devis et facturation', 'Préparation des devis et des factures, suivi des paiements et relances clients.'],
  ['Pré-comptabilité', 'Organisation des pièces et transmission des éléments nécessaires à votre cabinet comptable.'],
  ['Organisation et outils', 'Mise en place de procédures, simplification des tâches récurrentes et accompagnement dans la prise en main d’un logiciel de gestion.'],
];

export default function AdministrationPage() {
  return <>
    <Header />
    <main>
      <section className={styles.hero} aria-labelledby="gestion-title">
        <div className={styles.heroCopy}>
          <a className={styles.back} href="/#expertises">← Nos expertises</a>
          <h1 id="gestion-title">Gestion administrative</h1>
          <p>Confiez tout ou partie de votre administratif à Gesti’AG. Nous accompagnons les TPE, les PME et les indépendants sur site ou à distance, selon leurs besoins.</p>
          <a href={request} className="button light">Obtenir un devis personnalisé</a>
        </div>
      </section>
      <section className={styles.services} aria-labelledby="services-title">
        <h2 id="services-title">Ce que vous pouvez déléguer</h2>
        <div className={styles.grid}>
          {services.map(([title, description]) => <article key={title}>
            <h3>{title}</h3><p>{description}</p>
          </article>)}
        </div>
      </section>
      <section className={styles.support} aria-labelledby="support-title">
        <h2 id="support-title">Un renfort ponctuel ou régulier</h2>
        <div>
          <p>Besoin d’absorber un pic d’activité ou de remplacer temporairement votre assistante ? Gesti’AG peut prendre le relais sur une période définie. Pour les tâches qui reviennent chaque semaine ou chaque mois, l’équipe peut aussi intervenir régulièrement.</p>
          <a href={request} className="button">Parler de mon besoin ↗</a>
        </div>
      </section>
      <section className={styles.questions} aria-labelledby="questions-title">
        <h2 id="questions-title">Questions fréquentes</h2>
        <details><summary>Puis-je déléguer une seule tâche ?</summary><p>Oui. L’intervention peut porter sur un besoin précis ou sur plusieurs tâches administratives selon votre organisation.</p></details>
        <details><summary>Pouvez-vous intervenir dans nos locaux ?</summary><p>Oui, l’accompagnement peut se faire sur site ou à distance. Le format se définit ensemble en fonction de la mission.</p></details>
        <details><summary>Comment obtenir un devis ?</summary><p><a href={request}>Écrivez à Gesti’AG</a> en précisant les tâches à prendre en charge et le rythme souhaité.</p></details>
      </section>
    </main>
    <Footer />
  </>;
}
