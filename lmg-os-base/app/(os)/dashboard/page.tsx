import Link from "next/link";
import { displayDay, getGestiagClientOverview, parisDay } from "@/lib/gestiag-clients.server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const overview = await getGestiagClientOverview();
  const today = parisDay();
  const objectives = overview?.objectives.filter(item => item.progress < 100) ?? [];
  const validations = overview?.validations.filter(item => item.status === "pending") ?? [];
  const priorities = [
    ...objectives.filter(item => item.due_on && item.due_on <= today).map(item => ({ ...item, type: "Objectif", href: "/clients/objectifs" })),
    ...validations.map(item => ({ ...item, type: "Validation", href: "/clients/validations" })),
  ].sort((a, b) => (a.due_on ?? "9999").localeCompare(b.due_on ?? "9999"));
  const metrics = [
    ["Clients actifs", overview?.clients.filter(item => item.status === "active").length, "/clients"],
    ["Objectifs en cours", overview ? objectives.length : undefined, "/clients/objectifs"],
    ["Validations en attente", overview ? validations.length : undefined, "/clients/validations"],
    ["Actions à traiter", overview ? priorities.length : undefined, "#priorites"],
  ] as const;

  return <section className="min-h-screen bg-[#f5f8fa] p-6 text-[#062d39] lg:p-10">
    <div className="mx-auto max-w-[1500px]">
      <header className="flex flex-wrap items-end justify-between gap-5 border-b border-[#d5e0e5] pb-6">
        <div><p className="font-semibold">Pilotage Gesti’AG</p><h1 className="mt-2 text-4xl font-bold md:text-6xl">Vue d’ensemble</h1><p className="mt-2">{displayDay(today)}</p></div>
        <div className="flex flex-wrap gap-2">
          {[["Tous les clients", "/clients"], ["Projets internes", "/gestion/projets/internes"], ["Calendrier", "/gestion/projets/calendrier"]].map(([label, href]) =>
            <Link key={href} href={href} className="rounded-lg border border-[#bfdae2] bg-white px-4 py-2 font-semibold">{label}</Link>)}
        </div>
      </header>
      {!overview && <p className="mt-5" role="status">Les indicateurs clients sont indisponibles pour le moment.</p>}
      <div className="my-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value, href]) => <Link key={href} href={href} className="rounded-xl border border-[#d5e0e5] bg-white p-5 hover:border-[#007b72]">
          <span>{label}</span><strong className="mt-2 block text-3xl">{value ?? "—"}</strong>
        </Link>)}
      </div>
      <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#dff2fb] p-5">
        <div><h2 className="text-xl font-bold">Préparer la revue hebdomadaire</h2><p>Faire le point sur les échéances et les validations clients.</p></div>
        <Link href="#priorites" className="font-semibold">Voir les priorités →</Link>
      </section>
      <section id="priorites" className="rounded-xl border border-[#d5e0e5] bg-white p-5">
        <h2 className="mb-3 text-xl font-bold">À traiter maintenant</h2>
        {!overview ? <p>Données indisponibles.</p> : !priorities.length ? <p>Aucune action en attente.</p> :
          <ul className="divide-y divide-[#d5e0e5]">{priorities.slice(0, 8).map(item => <li key={item.type + item.id}>
            <Link href={item.href} className="flex flex-wrap justify-between gap-2 py-3"><strong>{item.title}</strong><span>{item.type} · {displayDay(item.due_on)}</span></Link>
          </li>)}</ul>}
      </section>
    </div>
  </section>;
}
