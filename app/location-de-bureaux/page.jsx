import { Header, Footer } from '../site-chrome';
import { email, officeInquiry } from '../site-navigation';
import { OfficeRequest } from './request';
import styles from './page.module.css';

export const metadata = {
  title: 'Location de bureaux | Gesti’AG',
  description: 'Vous cherchez un espace de travail ? Contactez Gesti’AG pour connaître les bureaux disponibles et les conditions de location.',
};

export default function OfficesPage() {
  return <>
    <Header />
    <main>
      <section className={styles.hero} aria-labelledby="office-title">
        <div className={styles.inner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Espaces de travail Gesti’AG</p>
            <h1 id="office-title">Location de bureaux</h1>
            <p>Un espace de travail pour vos besoins professionnels. Indiquez-nous la période et le type d’espace que vous recherchez, et parlons des options disponibles.</p>
            <a className="button light" href="#demande">Demander les disponibilités ↓</a>
          </div>
          <div className={styles.mark} aria-hidden="true"><span /><span /><span /></div>
        </div>
      </section>
      <section id="demande" className={styles.request} aria-labelledby="request-title">
        <div>
          <h2 id="request-title">Parlons de votre besoin.</h2>
          <p>Précisez vos dates, le nombre de personnes et la durée souhaitée. L’équipe pourra vous renseigner sur les disponibilités et les conditions de location.</p>
          <p className={styles.contact}>Vous préférez nous joindre directement ? <a href={officeInquiry}>{email}</a> <span>ou</span> <a href="tel:+33973019923">09 73 01 99 23</a>.</p>
        </div>
        <OfficeRequest />
      </section>
      <section className={styles.faq} aria-labelledby="office-faq">
        <h2 id="office-faq">Questions fréquentes</h2>
        <details><summary>Comment connaître les disponibilités ?</summary><p>Envoyez-nous les dates et la durée souhaitées. Nous vous indiquerons les options disponibles.</p></details>
        <details><summary>Comment connaître les tarifs ?</summary><p>Précisez votre besoin dans votre demande pour que l’équipe puisse vous renseigner sur les tarifs et les modalités.</p></details>
        <details><summary>Ma demande confirme-t-elle la réservation ?</summary><p>La réservation est confirmée directement par l’équipe Gesti’AG après échange avec vous.</p></details>
      </section>
    </main>
    <Footer />
  </>;
}
