export const gestiagModules = {
  projets: { title: "Projets", views: {
    "": { label: "Tous les projets", table: "gestiag_projects", date: "due_on" },
    internes: { label: "Projets internes", table: "gestiag_projects", filter: ["internal", true], date: "due_on" },
    taches: { label: "Tâches", table: "gestiag_tasks", date: "due_on" },
    calendrier: { label: "Calendrier des échéances", table: "gestiag_tasks", date: "due_on" },
  } },
  finance: { title: "Finance et juridique", views: {
    "": { label: "Vue financière", table: "gestiag_finance_records", date: "due_on" },
    devis: { label: "Devis", table: "gestiag_finance_records", filter: ["kind", "quote"], date: "due_on" },
    factures: { label: "Factures", table: "gestiag_finance_records", filter: ["kind", "invoice"], date: "due_on" },
    contrats: { label: "Contrats", table: "gestiag_finance_records", filter: ["kind", "contract"], date: "due_on" },
  } },
  communication: { title: "Communication", views: {
    "": { label: "Centre de communication", table: "gestiag_campaigns", date: "scheduled_on" },
    planning: { label: "Planning éditorial", table: "gestiag_campaigns", date: "scheduled_on" },
  } },
  administration: { title: "Administration", views: {
    "": { label: "Procédures internes", table: "gestiag_procedures" },
  } },
};

export const moduleHref = (section, view = "") =>
  "/os/gestion/" + section + (view ? "/" + view : "");
