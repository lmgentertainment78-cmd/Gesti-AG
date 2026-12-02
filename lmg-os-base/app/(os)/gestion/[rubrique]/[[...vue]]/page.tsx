import Link from "next/link";
import { notFound } from "next/navigation";
import { createAuthenticatedSupabaseClient } from "@/lib/supabase-auth.server";
import { displayDay } from "@/lib/gestiag-clients.server";
import { gestiagModules, moduleHref, type GestiagView } from "@/lib/gestiag-modules";

export const dynamic = "force-dynamic";
const labels: Record<string, string> = {
  planned: "Prévu", in_progress: "En cours", done: "Terminé", draft: "Brouillon",
  sent: "Envoyé", accepted: "Accepté", paid: "Payé", signed: "Signé",
  active: "Actif", archived: "Archivé", published: "Publié",
  quote: "Devis", invoice: "Facture", contract: "Contrat",
};
type WorkRow = { id: string; title: string; status: string; due_on?: string | null;
  scheduled_on?: string | null; kind?: string; amount_cents?: number | null; body?: string | null; project?: { title: string } | null };

export default async function ModulePage({ params }: { params: Promise<{ rubrique: string; vue?: string[] }> }) {
  const { rubrique, vue = [] } = await params;
  if (!Object.hasOwn(gestiagModules, rubrique)) notFound();
  const module = gestiagModules[rubrique as keyof typeof gestiagModules];
  const viewKey = vue.join("/");
  const views: Record<string, GestiagView> = module.views;
  if (!Object.hasOwn(views, viewKey)) notFound();
  const view = views[viewKey];
  const db = await createAuthenticatedSupabaseClient();
  const { data: { user }, error: authError } = await db.auth.getUser();
  const restricted = rubrique === "finance" || rubrique === "administration";
  const allowed = !authError && user?.app_metadata?.gestiag_os_access === true &&
    (!restricted || user.app_metadata?.gestiag_os_admin === true);

  const fields = view.table === "gestiag_tasks"
    ? "id, title, status, due_on, project:gestiag_projects(title)"
    : view.table === "gestiag_finance_records"
      ? "id, title, status, kind, amount_cents, due_on"
      : view.table === "gestiag_procedures"
        ? "id, title, status, body"
        : `id, title, status, ${view.date}`;
  let query = db.from(view.table).select(fields).limit(100);
  if (view.filter) query = query.eq(...view.filter);
  if (viewKey === "calendrier" || viewKey === "planning") query = query.not(view.date!, "is", null);
  query = view.date ? query.order(view.date, { nullsFirst: false }).order("id") : query.order("title").order("id");
  const result = allowed ? await query.returns<WorkRow[]>() : null;

  return <section className="min-h-screen bg-[#f5f8fa] p-6 text-[#062d39] lg:p-10">
    <div className="mx-auto max-w-[1500px]">
      <Link href="/dashboard" className="text-sm font-semibold">← Vue d’ensemble</Link>
      <p className="mt-4 text-sm">{module.title}</p>
      <h1 className="mt-2 text-4xl font-bold">{view.label}</h1>
      <nav aria-label={module.title} className="my-6 flex flex-wrap gap-2">
        {Object.entries(views).map(([key, item]) => <Link key={key} href={moduleHref(rubrique, key)}
          aria-current={key === viewKey ? "page" : undefined}
          className={`rounded-lg border border-[#bfdae2] px-4 py-2 text-sm font-semibold ${key === viewKey ? "bg-[#062d39] text-white" : "bg-white"}`}>
          {item.label}
        </Link>)}
      </nav>
      {!allowed ? <p role="status">Votre compte n’a pas accès à ces données.</p> :
        result?.error ? <p role="status">Les données de cette rubrique sont indisponibles pour le moment.</p> :
        !result?.data?.length ? <p>Aucun élément enregistré dans cette vue.</p> :
        <ul className="divide-y divide-[#d5e0e5] rounded-xl border border-[#d5e0e5] bg-white px-5">
          {result.data.map(row => <li key={row.id} className="py-4">
            <strong>{row.title}</strong>
            <p>{[row.project?.title, row.kind ? labels[row.kind] : null, labels[row.status],
              view.date ? displayDay(row.due_on ?? row.scheduled_on ?? null) : null,
              row.amount_cents == null ? null : new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(row.amount_cents / 100),
            ].filter(Boolean).join(" · ")}</p>
            {row.body && <details className="mt-2"><summary>Consulter la procédure</summary><p className="mt-2 whitespace-pre-wrap">{row.body}</p></details>}
          </li>)}
        </ul>}
    </div>
  </section>;
}
