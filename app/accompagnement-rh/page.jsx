import { Header, Footer } from '../site-chrome';
import { email } from '../site-navigation';
import styles from '../gestion-administrative/page.module.css';

export const metadata = {
  title: 'Accompagnement RH pour les TPE et PME | Gesti’AG',
  description: 'Gesti’AG accompagne les TPE et PME dans la gestion du personnel, l’organisation interne et la mise en place d’avantages salariés.',
};

const request = 'mailto:' + email + '?' + new URLSearchParams({
  subject: 'Demande de devis – Accompagnement RH',
  body: 'Bonjour,\n\nJe souhaite échanger au sujet de votre accompagnement RH.\n\nEntreprise et taille de l’équipe :\nBesoin principal :\nRythme souhaité :\n\nMerci,',
}).toString().replaceAll('+', '%20');

const services = [
  ['Administration du personnel', 'Tenue des dossiers salariés, suivi administratif des contrats, des avenants et des déclarations, gestion des absences, des arrêts et de leurs justificatifs.'],
  ['Préparation de la paie', 'Collecte et transmission des éléments de paie, appui administratif à la mise en place de primes ou d’un dispositif d’intéressement.'],
  ['Organisation interne', 'Analyse de votre fonctionnement, clarification des rôles et simplification des circuits documentaires. Gesti’AG vous aide à choisir des outils adaptés et à faire évoluer vos pratiques.'],
];

export default function AccompagnementRHPage() {
  return <>
    <Header />
    <main>
      <section
        className={styles.hero}
        style={{ '--expertise-hero': "url('/images/accompagnement-rh.webp')" }}
        aria-labelledby="rh-title"
      >
        <div className={styles.heroCopy}>
          <a className={styles.back} href="/#expertises">← Nos expertises</a>
          <h1 id="rh-title">Accompagnement RH</h1>
          <p>Gesti’AG aide les TPE et PME à gérer les dossiers de leurs salariés, à préparer les éléments de paie et à organiser leur quotidien RH.</p>
          <a href={request} className="button light">Demander un devis</a>
        </div>
      </section>
      <section className={styles.services} aria-labelledby="rh-services">
        <h2 id="rh-services">Un appui pour vos RH au quotidien</h2>
        <div className={styles.grid}>
          {services.map(([title, description]) => <article key={title}>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>)}
        </div>
      </section>
      <section className={styles.support} aria-labelledby="rh-avantages">
        <h2 id="rh-avantages">Des avantages pour vos salariés</h2>
        <div>
          <p>Gesti’AG vous accompagne dans la mise en place d’une solution digitale qui facilite l’accès de vos salariés à des avantages. Vous pouvez ainsi soutenir leur pouvoir d’achat et renforcer l’attractivité de votre entreprise.</p>
          <a href={request} className="button">Parler de mon besoin ↗</a>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
