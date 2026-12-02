import './globals.css';

export const metadata = {
  title: 'Gesti’AG | Gestion administrative et location de bureaux',
  description: 'Gesti’AG accompagne les entreprises dans leur gestion administrative et propose des bureaux à louer.',
};

export default function Layout({ children }) {
  return <html lang="fr"><body>{children}</body></html>;
}
