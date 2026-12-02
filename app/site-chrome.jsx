'use client';

import { useEffect, useRef } from 'react';
import { logo, footerLogo } from './images';
import { site, email, services, navigation } from './site-navigation';

export function Header() {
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
    <a href="/" className="brand"><img src={logo} alt="Gesti’AG – accueil" /></a>
    <nav aria-label="Navigation principale">
      <NavigationMenu title="À propos de Gesti’AG"
        description="Découvrez notre histoire, notre équipe et notre expérience."
        links={[
          ['Notre histoire', site + '/about-4'],
          ['Notre équipe', site + '/notre-%C3%A9quipe'],
          ['Gesti’AG en chiffres', '/#a-propos'],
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

export function Footer() {
  return <footer>
      <div className="footer-grid">
        <div id="contact"><div className="footer-brand"><img src={footerLogo} alt="Gesti’AG" /></div><p>Gestion administrative sur mesure</p><a href={'mailto:' + email}>{email}</a><a href="tel:+33973019923">09 73 01 99 23</a></div>
        <div><h2>Gesti’AG</h2>{navigation.map(([label, href]) => <a key={label} href={href}>{label}</a>)}<p id="connexion">L’espace client ouvrira prochainement.</p></div>
        <div><h2>Nos expertises</h2>{services.map(([label, , href]) => <a key={label} href={href}>{label}</a>)}</div>
        <FooterSocials />
      </div>
      <FooterLegal />
    </footer>;
}
