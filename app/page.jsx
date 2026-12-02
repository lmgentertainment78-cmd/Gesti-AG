'use client';

import { useEffect, useRef } from 'react';
import { Header, Footer } from './site-chrome';
import { google, offices, quote, services } from './site-navigation';

function Gallery() {
  const section = useRef(null);
  const rail = useRef(null);
  const progress = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1000px) and (prefers-reduced-motion: no-preference)');
    const update = () => {
      const area = section.current;
      const lane = rail.current;
      const distance = lane.scrollWidth - lane.clientWidth;
      if (media.matches) {
        area.style.setProperty('--travel', distance + 'px');
        const offset = Math.min(distance, Math.max(0, -area.getBoundingClientRect().top + 75));
        lane.scrollLeft = offset;
      } else {
        area.style.removeProperty('--travel');
      }
      progress.current.style.setProperty('--progress', (distance ? 100 * lane.scrollLeft / distance : 0) + '%');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    rail.current.addEventListener('scroll', update);
    const lane = rail.current;
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      lane.removeEventListener('scroll', update);
    };
  }, []);

  function move(direction) {
    const lane = rail.current;
    const step = lane.firstElementChild.offsetWidth + 24;
    if (window.matchMedia('(min-width: 1000px) and (prefers-reduced-motion: no-preference)').matches) {
      const start = window.scrollY + section.current.getBoundingClientRect().top - 75;
      const next = Math.max(0, Math.min(lane.scrollWidth - lane.clientWidth, lane.scrollLeft + step * direction));
      window.scrollTo({ top: start + next, behavior: 'smooth' });
    } else {
      lane.scrollBy({ left: step * direction, behavior: 'auto' });
    }
  }

  return <section id="expertises" className="expertises" ref={section}>
    <div className="expertise-panel">
      <div className="expertise-title">
        <h2>Nos<br /> expertises</h2>
        <div className="gallery-tools">
          <span ref={progress} className="progress" aria-hidden="true" />
          <button onClick={() => move(-1)} aria-label="Expertise précédente">←</button>
          <button onClick={() => move(1)} aria-label="Expertise suivante">→</button>
        </div>
      </div>
      <div className="rail" ref={rail} role="region" aria-label="Galerie des expertises" tabIndex={0}>
        {services.map(([title, description, href, photo]) => <a className={'card ' + (photo || '')} key={title} href={href}>
          <div><h3>{title}</h3><p>{description}</p></div>
        </a>)}
      </div>
    </div>
  </section>;
}

const clients = [
  ['DocForSport', 'docforsport.svg'],
  ['Dr House Immo', 'dr-house-immo.webp'],
  ['Cardio Templemars', 'cardio-templemars.png'],
  ['PGST', 'pgst.webp'],
];

function ClientLogos() {
  return <section className="references" aria-labelledby="references-title">
    <h2 id="references-title">Ils nous font confiance</h2>
    <div className="references-window">
      <div className="references-track">
        {[false, true].map(duplicate => <ul key={String(duplicate)}
          className="references-group" aria-hidden={duplicate || undefined}>
          {clients.map(([name, file]) => <li key={file}>
            <img src={'/logos/' + file} alt={duplicate ? '' : name} width={156} height={58} />
          </li>)}
        </ul>)}
      </div>
    </div>
  </section>;
}

export default function Home() {
  return <>
    <Header />
    <main>
      <section className="hero">
        <h1>+ de 20 ans<br /><strong>D’EXPÉRIENCE</strong></h1>
        <span className="stripe" aria-hidden="true" />
        <p>Gesti’AG accompagne les TPE et PME dans leur gestion administrative, leurs RH et leur facturation, sur site ou à distance.</p>
        <a className="button light" href={quote}>Obtenir un devis personnalisé</a>
      </section>
      <ClientLogos />
      <Gallery />
      <section className="reviews section-pad">
        <div className="section-heading"><h2>Ce que nos clients en disent</h2><a className="button outline" href={google}>Voir les avis sur Google ↗</a></div>
      </section>
      <section className="stats section-pad" id="a-propos">
        <p className="eyebrow">Gesti’AG en chiffres</p>
        <span className="stripe" aria-hidden="true" />
        <div className="split"><h2>Plus de temps pour <em>votre métier.</em></h2><p>Gesti’AG vous accompagne dans la gestion de votre entreprise, pour des besoins ponctuels ou réguliers, sur site ou à distance.</p></div>
        <dl><div><dt>+ de 20 ans</dt><dd>d’expérience</dd></div></dl>
      </section>
      <section id="faq" className="section-pad faq">
        <h2>FAQ</h2>
        <details><summary>Gesti’AG intervient-elle à distance ?</summary><p>Oui, Gesti’AG intervient sur site ou à distance selon vos besoins.</p></details>
        <details><summary>Comment demander un devis ?</summary><p><a href={quote}>Envoyez-nous votre demande par e-mail.</a></p></details>
        <details><summary>Comment réserver un bureau ?</summary><p><a href={offices}>Consultez la page Location de bureaux pour demander les disponibilités.</a></p></details>
      </section>
      <section className="newsletter">
        <div className="split">
          <div><p className="eyebrow">La newsletter Gesti’AG</p><h2>Simplifiez votre quotidien.</h2><p>Conseils pratiques et actualités de Gesti’AG.</p></div>
          <form onSubmit={event => event.preventDefault()}>
            <fieldset disabled><label htmlFor="newsletter-email">Votre adresse e-mail</label><div className="email-row"><input id="newsletter-email" type="email" placeholder="vous@entreprise.fr" /><button className="button">S’inscrire ↗</button></div></fieldset>
            <small>Les inscriptions ouvriront prochainement.</small>
          </form>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
