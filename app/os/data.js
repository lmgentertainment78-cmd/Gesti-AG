import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { osAuth } from "./auth";
import { canAccessOS } from "./auth-config";

export const requireGestiagTeam = cache(async () => {
  const db = await osAuth();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !canAccessOS(user)) redirect("/os");
  return { db, user };
});

export async function getGestiagClientOverview() {
  const { db } = await requireGestiagTeam();
  const [clients, objectives, validations] = await Promise.all([
    db.from("gestiag_clients").select("id, name, contact_name, email, status").order("name"),
    db.from("gestiag_client_objectives").select("id, client_id, title, due_on, progress").order("due_on", { nullsFirst: false }).order("id"),
    db.from("gestiag_client_validations").select("id, client_id, title, due_on, status").order("due_on", { nullsFirst: false }).order("id"),
  ]);
  if (clients.error || objectives.error || validations.error) return null;
  return { clients: clients.data, objectives: objectives.data, validations: validations.data };
}

export function parisDay(date = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(date);
}

export function displayDay(day) {
  return day ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" })
    .format(new Date(day + "T12:00:00Z")) : "Sans échéance";
}
