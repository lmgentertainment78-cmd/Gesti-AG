import { notFound } from 'next/navigation';

const contact = 'mailto:contact@gestiag.com';
const pages = {
  'politique-de-cookies': {
    title: 'Politique de cookies',
    content: <><p>Le site Gesti’AG n’active actuellement aucun traceur publicitaire ni outil de mesure d’audience. Aucun cookie facultatif n’est proposé.</p><p>Les services externes accessibles depuis nos liens, comme Google Maps et les réseaux sociaux, appliquent leurs propres politiques lorsque vous les ouvrez.</p></>,
  },
  confidentialite: {
    title: 'Confidentialité',
    content: <><p>Si vous contactez Gesti’AG par e-mail ou par téléphone, les informations que vous nous communiquez servent à répondre à votre demande.</p><p>Pour toute question sur vos données personnelles ou pour exercer vos droits, contactez-nous à <a href={contact}>contact@gestiag.com</a>.</p></>,
  },
  accessibilite: {
    title: 'Accessibilité',
    content: <p>Si vous rencontrez une difficulté pour consulter une page ou utiliser une fonctionnalité du site, écrivez à <a href={contact}>contact@gestiag.com</a> en indiquant la page et la difficulté rencontrée.</p>,
  },
  'plan-du-site': {
    title: 'Plan du site',
    content: <ul>
      <li><a href="/">Accueil</a></li>
      <li><a href="/#a-propos">À propos de Gesti’AG</a></li>
      <li><a href="/#expertises">Nos expertises</a></li>
      <li><a href="/location-de-bureaux">Location de bureaux</a></li>
      <li><a href="/gestion-administrative">Gestion administrative</a></li>
      <li><a href="/accompagnement-rh">Accompagnement RH</a></li>
      <li><a href="/#faq">FAQ</a></li>
      <li><a href="/#contact">Contact</a></li>
      <li><a href="/#connexion">Connexion</a></li>
      <li><a href="https://www.gestiag.fr/about-4-1">Mentions légales</a></li>
      <li><a href="/politique-de-cookies">Politique de cookies</a></li>
      <li><a href="/confidentialite">Confidentialité</a></li>
      <li><a href="/accessibilite">Accessibilité</a></li>
    </ul>,
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(pages).map(page => ({ page }));
}

export async function generateMetadata({ params }) {
  const { page } = await params;
  if (!Object.hasOwn(pages, page)) notFound();
  return { title: pages[page].title + ' | Gesti’AG' };
}

export default async function InformationPage({ params }) {
  const { page } = await params;
  if (!Object.hasOwn(pages, page)) notFound();
  return <main className="section-pad information-page">
    <a href="/">← Retour à l’accueil</a>
    <h1>{pages[page].title}</h1>
    {pages[page].content}
  </main>;
}
