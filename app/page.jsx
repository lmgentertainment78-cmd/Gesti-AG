'use client';

import { useEffect, useRef } from 'react';
import { logo, footerLogo } from './images';

const site = 'https://www.gestiag.fr';
const email = 'contact@gestiag.com';
const quote = 'mailto:' + email + '?subject=Demande%20de%20devis';
const offices = 'mailto:' + email + '?subject=Location%20de%20bureau';
const directions = 'https://www.google.com/maps/search/?api=1&query=Gesti%27AG+523+rue+Jean+Jaur%C3%A8s+Lourches';
const google = 'https://www.google.com/maps/search/?api=1&query=Gesti%27AG+Lourches';

const services = [
  ['Location de bureaux', 'Un espace de travail pour vos besoins professionnels.', offices, 'bureau'],
  ['Gestion administrative', 'Déléguez vos tâches administratives, sur site ou à distance.', site + '/about-6', 'gestion'],
  ['Accompagnement RH', 'Un appui pour le suivi administratif de votre équipe.', site + '/about-6-1'],
  ['Facturation et pré-comptabilité', 'Organisez votre facturation et préparez vos pièces comptables.', site + '/about-6-2'],
  ['Formation professionnelle', 'Découvrez les possibilités de formation.', site + '/about-6-3'],
  ['Chasseur de biens', 'Faites-vous accompagner dans votre recherche.', site + '/about-6-4'],
  ['Immobilier', 'Découvrez les prestations immobilières de Gesti’AG.', site + '/about-6-5'],
];

const navigation = [
  ['À propos de Gesti’AG', '#a-propos'], ['Expertises', '#expertises'],
  ['Nous trouver', directions], ['Contact', '#contact'], ['FAQ', '#faq'],
  ['Connexion', '#connexion'], ['Réserver un bureau', offices],
];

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
        {services.map(([title, description, href, photo]) => <article className={'card ' + (photo || '')} key={title}>
          <div><h3>{title}</h3><p>{description}</p><a className="button light" href={href} aria-label={'Découvrir : ' + title}>Découvrir ↗</a></div>
        </article>)}
      </div>
    </div>
  </section>;
}

function Header() {
  const header = useRef(null);

  useEffect(() => {
    function closeOutside(event) {
      if (!header.current.contains(event.target)) {
        const open = header.current.querySelector('details[open]');
        if (open) open.open = false;
      }
    }

    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  function closeMenu(menu, restoreFocus = false) {
    menu.open = false;
    if (restoreFocus) menu.querySelector('summary').focus();
  }

  return <header className="header" ref={header} onKeyDown={event => {
    const open = header.current.querySelector('details[open]');
    if (event.key === 'Escape' && open) closeMenu(open, true);
  }}>
    <a href="#" className="brand"><img src={logo} alt="Gesti’AG – accueil" /></a>
    <nav aria-label="Navigation principale">
      <NavigationMenu title="À propos de Gesti’AG"
        description="Découvrez notre histoire, notre équipe et notre expérience."
        links={[
          ['Notre histoire', site + '/about-4'],
          ['Notre équipe', site + '/notre-%C3%A9quipe'],
          ['Gesti’AG en chiffres', '#a-propos'],
        ]} closeMenu={closeMenu} />
      <NavigationMenu title="Expertises"
        description="Découvrez nos prestations, de la gestion administrative à la location de bureaux."
        links={services.map(([title, , href]) => [title, href])} closeMenu={closeMenu} />
      {navigation.slice(2).map(([label, href], i) => <a key={label} className={i === 3 ? 'button outline' : i === 4 ? 'button booking' : ''} href={href} onClick={() => {
        const open = header.current.querySelector('details[open]');
        if (open) closeMenu(open);
      }}>{label}</a>)}
    </nav>
  </header>;
}

function NavigationMenu({ title, description, links, closeMenu }) {
  const menu = useRef(null);

  return <details name="main-navigation" ref={menu}>
    <summary>{title}<span className="menu-indicator" aria-hidden="true" /></summary>
    <div className="nav-panel">
      <div className="nav-panel-intro">
        <p className="nav-panel-title">{title}</p>
        <p>{description}</p>
      </div>
      <ul>{links.map(([label, href]) => <li key={label}>
        <a href={href} onClick={() => closeMenu(menu.current, true)}>{label}<span aria-hidden="true">↗</span></a>
      </li>)}</ul>
      <button className="nav-close" type="button" aria-label="Fermer le menu" onClick={() => closeMenu(menu.current, true)}>×</button>
    </div>
  </details>;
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

function FooterSocials() {
  return <div>
    <h2>Suivez-nous</h2>
    <div className="footer-socials">
      <a href="https://www.linkedin.com/company/gesti-ag/" aria-label="LinkedIn">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <circle cx="5" cy="5" r="2" /><path d="M3 9h4v12H3zm6 0h4v1.7A4 4 0 0 1 16.5 9c3 0 4.5 1.8 4.5 5v7h-4v-6.5c0-1.6-.6-2.4-1.8-2.4-1.4 0-2.2 1-2.2 2.5V21H9z" />
        </svg>
      </a>
      <a href="https://www.instagram.com/gesti.ag/" aria-label="Instagram">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <a href="https://www.facebook.com/profile.php?id=100032788105976" aria-label="Facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M14 22v-9h3l.5-3.5H14V7.3c0-1 .3-1.8 1.8-1.8H18V2.4a24 24 0 0 0-3-.2c-3 0-5 1.8-5 5.1v2.2H7V13h3v9z" />
        </svg>
      </a>
    </div>
  </div>;
}

function FooterLegal() {
  const cookies = useRef(null);

  return <div className="legal">
    <button className="cookie-shortcut" type="button" aria-label="Ouvrir les préférences de cookies"
      onClick={() => cookies.current.showModal()}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3 4.3 3 3 0 0 0 3.7 3.3 3 3 0 0 0 2.8 1.9Z" />
        <path d="M8 9h.01M7 14h.01M12 13h.01M11 18h.01M16 16h.01" strokeWidth="2.5" />
      </svg>
    </button>
    <nav aria-label="Informations légales">
      <a href={site + '/about-4-1'}>Mentions légales</a>
      <a href="/politique-de-cookies">Politique de cookies</a>
      <a href="/confidentialite">Confidentialité</a>
      <button type="button" onClick={() => cookies.current.showModal()}>Gérer mes cookies</button>
      <a href="/accessibilite">Accessibilité</a>
      <a href="/plan-du-site">Plan du site</a>
    </nav>
    <span>© {new Date().getFullYear()} Gesti’AG</span>
    <dialog ref={cookies} className="cookie-dialog" aria-labelledby="cookie-title">
      <h2 id="cookie-title">Gérer mes cookies</h2>
      <p>Aucun cookie facultatif n’est actuellement activé sur ce site.</p>
      <a href="/politique-de-cookies">Consulter la politique de cookies</a>
      <form method="dialog"><button className="button">Fermer</button></form>
    </dialog>
  </div>;
}

export default function Home() {
  return <>
    <Header />
    <main>
      <section className="hero">
        <h1>+ de 20 ans<br /><strong>D’EXPÉRIENCE</strong></h1>
        <span className="stripe" aria-hidden="true" />
        <p>Gesti’AG, où la simplification administrative devient la clé de votre performance pour une gestion générale optimale et sur mesure.</p>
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
        <details><summary>Comment réserver un bureau ?</summary><p><a href={offices}>Contactez-nous pour connaître les disponibilités.</a></p></details>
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
    <footer>
      <div className="footer-grid">
        <div id="contact"><div className="footer-brand"><img src={footerLogo} alt="Gesti’AG" /></div><p>Gestion administrative sur mesure</p><a href={'mailto:' + email}>{email}</a><a href="tel:+33973019923">09 73 01 99 23</a></div>
        <div><h2>Gesti’AG</h2>{navigation.map(([label, href]) => <a key={label} href={href}>{label}</a>)}<p id="connexion">L’espace client ouvrira prochainement.</p></div>
        <div><h2>Nos expertises</h2>{services.map(([label, , href]) => <a key={label} href={href}>{label}</a>)}</div>
        <FooterSocials />
      </div>
      <FooterLegal />
    </footer>
  </>;
}
