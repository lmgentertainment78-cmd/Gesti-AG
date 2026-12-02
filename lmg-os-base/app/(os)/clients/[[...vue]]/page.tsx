import Link from "next/link";
import { notFound } from "next/navigation";
import { displayDay, getGestiagClientOverview } from "@/lib/gestiag-clients.server";

export const dynamic = "force-dynamic";
const views = [
  { path: "", label: "Tous les clients" },
  { path: "objectifs", label: "Objectifs" },
  { path: "validations", label: "Validations" },
];
const statuses: Record<string, string> = {
  active: "Actif", paused: "En pause", archived: "Archivé",
  pending: "En attente", approved: "Validée", changes_requested: "Modifications demandées",
};

export default async function ClientsPage({ params }: { params: Promise<{ vue?: string[] }> }) {
  const { vue = [] } = await params;
  const active = views.find(view => view.path === vue.join("/"));
  if (!active) notFound();
  const overview = await getGestiagClientOverview();
  const clientName = (id: string) => overview?.clients.find(client => client.id === id)?.name ?? "Client";
  return <section className="min-h-screen bg-[#f5f8fa] p-6 text-[#062d39] lg:p-10">
    <div className="mx-auto max-w-[1500px]">
      <Link href="/dashboard" className="text-sm font-semibold">← Vue d’ensemble</Link>
      <h1 className="mt-4 text-4xl font-bold">{active.label}</h1>
      <nav aria-label="Suivi clients" className="my-6 flex flex-wrap gap-2">
        {views.map(view => <Link key={view.path} href={view.path ? "/clients/" + view.path : "/clients"}
          aria-current={active === view ? "page" : undefined}
          className={`rounded-lg border border-[#bfdae2] px-4 py-2 text-sm font-semibold ${active === view ? "bg-[#062d39] text-white" : "bg-white"}`}>
          {view.label}
        </Link>)}
      </nav>
      {!overview ? <p role="status">Les données clients sont indisponibles pour le moment.</p> :
        <ul className="divide-y divide-[#d5e0e5] rounded-xl border border-[#d5e0e5] bg-white px-5">
          {active.path === "" && (overview.clients.length ? overview.clients.map(client =>
            <li key={client.id} className="py-4"><strong>{client.name}</strong><p>{[client.contact_name, client.email, statuses[client.status]].filter(Boolean).join(" · ")}</p></li>
          ) : <li className="py-4">Aucun client enregistré.</li>)}
          {active.path === "objectifs" && (overview.objectives.length ? overview.objectives.map(objective =>
            <li key={objective.id} className="py-4"><strong>{objective.title}</strong><p>{clientName(objective.client_id)} · {objective.progress} % · {displayDay(objective.due_on)}</p></li>
          ) : <li className="py-4">Aucun objectif enregistré.</li>)}
          {active.path === "validations" && (overview.validations.length ? overview.validations.map(validation =>
            <li key={validation.id} className="py-4"><strong>{validation.title}</strong><p>{clientName(validation.client_id)} · {statuses[validation.status]} · {displayDay(validation.due_on)}</p></li>
          ) : <li className="py-4">Aucune validation enregistrée.</li>)}
        </ul>}
    </div>
  </section>;
}
