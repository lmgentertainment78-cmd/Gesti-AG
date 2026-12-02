import { notFound } from 'next/navigation';
import Workspace from './workspace';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'OS Gesti’AG', robots: { index: false, follow: false } };

export default function OSPage() {
  if (process.env.NODE_ENV !== 'development' || process.env.GESTIAG_OS_DEMO !== '1') notFound();
  return <Workspace />;
}
