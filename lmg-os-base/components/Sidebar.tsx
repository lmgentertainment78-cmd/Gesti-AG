"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { getRoleHome, ROLES } from "@/lib/roles";
import { supabaseBrowser } from "@/lib/supabase-browser";
import LogoutButton from "./LogoutButton";
import NotificationsBell from "./NotificationsBell";

type SidebarLink = {
  href: string;
  label: string;
  badge?: "notifications" | "chat";
};

type SidebarSection = {
  title: string;
  eyebrow: string;
  links: SidebarLink[];
};

const sections: SidebarSection[] = [
  { title: "Accueil", eyebrow: "01", links: [
    { href: "/dashboard", label: "Vue d’ensemble" },
    { href: "/dashboard/priorites", label: "Priorités" },
    { href: "/dashboard/revue-hebdomadaire", label: "Revue hebdomadaire" },
    { href: "/mon-travail", label: "Mon travail" },
  ] },
  { title: "Clients", eyebrow: "02", links: [
    { href: "/clients", label: "Tous les clients" },
    { href: "/clients/objectifs", label: "Objectifs" },
    { href: "/clients/validations", label: "Validations" },
    { href: "/prospects", label: "Prospects" },
  ] },
  { title: "Projets", eyebrow: "03", links: [
    { href: "/projets", label: "Tous les projets" },
    { href: "/projets-internes", label: "Projets internes" },
    { href: "/taches", label: "Tâches" },
    { href: "/calendrier/global", label: "Calendrier" },
    { href: "/drive", label: "Documents" },
  ] },
  { title: "Finance et juridique", eyebrow: "04", links: [
    { href: "/finances/dashboard", label: "Vue financière" },
    { href: "/finances", label: "Transactions" },
    { href: "/contrats", label: "Contrats" },
  ] },
  { title: "Communication", eyebrow: "05", links: [
    { href: "/communication", label: "Centre de communication" },
    { href: "/campagnes", label: "Campagnes" },
    { href: "/chat", label: "Chat d’équipe", badge: "chat" },
    { href: "/chat/prive", label: "Messages privés" },
    { href: "/notifications", label: "Notifications", badge: "notifications" },
  ] },
  { title: "Administration", eyebrow: "06", links: [
    { href: "/equipe", label: "Équipe" },
    { href: "/invitations", label: "Invitations" },
    { href: "/admin", label: "Console d’administration" },
  ] },
];

const roleLabels: Record<string, string> = {
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.ADMIN]: "Administrateur",
  [ROLES.MANAGER]: "Manager",
  [ROLES.ARTISTIC_DIRECTOR]: "Direction artistique",
  [ROLES.ARTISTE]: "Artiste",
  [ROLES.PRESTATAIRE]: "Prestataire",
};

export default function Sidebar() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadChatNotifications, setUnreadChatNotifications] = useState(0);
  const [openSections, setOpenSections] = useState<string[]>(["Accueil"]);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof supabaseBrowser.channel> | null = null;
    let refreshCounts: (() => void) | null = null;

    async function fetchUserData() {
      const { data: { user } } = await supabaseBrowser.auth.getUser();
      if (!user || !active) return;

      setUserEmail(user.email || "");
      setAvatarUrl(user.user_metadata?.avatar_url || "");

      const { data: profile } = await supabaseBrowser
        .from("profiles")
        .select("role, nom")
        .eq("id", user.id)
        .single();

      if (!active) return;
      setRole(profile?.role || null);
      setUserName(
        profile?.nom || user.user_metadata?.full_name ||
        user.user_metadata?.name || user.email?.split("@")[0] || "Utilisateur"
      );

      async function loadCounts(userId: string) {
        const [{ count: notifications }, { count: chat }] =
          await Promise.all([
            supabaseBrowser.from("notifications").select("*", { count: "exact", head: true })
              .eq("user_id", userId).eq("is_read", false),
            supabaseBrowser.from("notifications").select("*", { count: "exact", head: true })
              .eq("user_id", userId).eq("type", "Chat").eq("is_read", false),
          ]);

        if (!active) return;
        setUnreadNotifications(notifications || 0);
        setUnreadChatNotifications(chat || 0);
      }

      await loadCounts(user.id);
      refreshCounts = () => void loadCounts(user.id);
      window.addEventListener("lmg:notifications-changed", refreshCounts);
      channel = supabaseBrowser.channel(`sidebar-notifications-count-${user.id}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
          () => loadCounts(user.id))
        .subscribe();
    }

    fetchUserData();
    return () => {
      active = false;
      if (refreshCounts) window.removeEventListener("lmg:notifications-changed", refreshCounts);
      if (channel) supabaseBrowser.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const activeSection = sections.find((section) =>
      section.links.some((link) => isActiveLink(pathname, link.href))
    );
    if (activeSection) {
      setOpenSections((current) => current.includes(activeSection.title)
        ? current : [...current, activeSection.title]);
    }
  }, [pathname]);

  const canUseGlobalTools = role === ROLES.SUPER_ADMIN || role === ROLES.ADMIN || role === ROLES.MANAGER || role === ROLES.ARTISTIC_DIRECTOR;
  const homeHref = getRoleHome(role);
  const visibleSections = sections.filter(section => section.title !== "Administration" || role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN);
  const term = query.trim().toLocaleLowerCase("fr");
  const results = term ? visibleSections.flatMap(section => section.links)
    .filter(link => link.label.toLocaleLowerCase("fr").includes(term)).slice(0, 6) : [];
  const roleLabel = role ? roleLabels[role] || role : "Chargement...";
  const userInitials = userName.split(" ").filter(Boolean).map((part) => part[0])
    .join("").slice(0, 2).toUpperCase() || "GA";

  function toggleSection(title: string) {
    setOpenSections((current) => current.includes(title)
      ? current.filter((item) => item !== title) : [...current, title]);
  }

  function badgeCount(badge: SidebarLink["badge"]) {
    if (badge === "notifications") return unreadNotifications;
    if (badge === "chat") return unreadChatNotifications;
    return 0;
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-white/10 bg-[#062d39] text-white">
      <div className="shrink-0 border-b border-white/10 px-5 pb-5 pt-6">
        <Link href={homeHref} className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-base font-bold">Gesti’AG</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#a4dcec]">Espace équipe</p>
          </div>
        </Link>
        {role && <div className="mt-5">
          <input type="search" aria-label="Rechercher une rubrique" placeholder="Rechercher une rubrique"
            className="w-full rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-sm text-white"
            value={query} onChange={(event) => setQuery(event.target.value)} />
          {term && <ul className="mt-2 text-sm">
            {results.map(link => <li key={link.href}><Link className="block rounded-lg px-3 py-2 hover:bg-white/10"
              href={link.href} onClick={() => setQuery("")}>{link.label}</Link></li>)}
            {!results.length && <li className="px-3 py-2 text-[#b7d5de]">Aucun résultat</li>}
          </ul>}
        </div>}
      </div>

      <nav aria-label="Modules Gesti’AG" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-2">
          {!role && (
            <div className="space-y-3 px-3 py-2" aria-label="Chargement de la navigation">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-11 animate-pulse rounded-xl bg-white/10" />
              ))}
            </div>
          )}
          {role && visibleSections.map((section) => {
            const isOpen = openSections.includes(section.title);
            const sectionIsActive = section.links.some((link) => isActiveLink(pathname, link.href));
            return (
              <section key={section.title}>
                <button type="button" onClick={() => toggleSection(section.title)} aria-expanded={isOpen}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${sectionIsActive || isOpen ? "bg-white/10 text-white" : "text-[#b7d5de] hover:bg-white/10 hover:text-zinc-200"}`}>
                  <span className="w-6 text-[10px] font-bold tracking-wider text-[#b7d5de]">{section.eyebrow}</span>
                  <span className="flex-1 text-sm font-semibold">{section.title}</span>
                  <svg viewBox="0 0 20 20" aria-hidden="true" className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="m5 7.5 5 5 5-5" />
                  </svg>
                </button>

                {isOpen && (
                  <div className="ml-6 mt-1 space-y-1 border-l border-white/10 pl-3">
                    {section.links.map((link) => {
                      const active = isActiveLink(pathname, link.href);
                      const count = badgeCount(link.badge);
                      return (
                        <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}
                          className={`group flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${active ? "bg-white font-semibold text-black" : "text-[#c7e2e8] hover:bg-white/15 hover:text-white"}`}>
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? "bg-[#00a4c8]" : "bg-zinc-700 group-hover:bg-zinc-500"}`} />
                          <span className="min-w-0 flex-1 truncate">{link.label}</span>
                          {count > 0 && (
                            <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold ${active ? "bg-[#062d39] text-white" : "bg-red-500 text-white"}`}>
                              {count > 99 ? "99+" : count}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/10 bg-[#062d39] p-4">
        <p className="mb-1 px-2 text-[11px] font-semibold text-[#b7d5de]">Compte connecté</p>
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link href="/profil" className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 transition ${pathname === "/profil" ? "bg-white/15" : "hover:bg-white/10"}`}>
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-zinc-800 bg-white">
              {avatarUrl ? (
                <img src={avatarUrl} alt={userName || "Photo de profil"} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-black text-black">{userInitials}</div>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{userName || "Utilisateur"}</p>
              <p className="truncate text-[11px] text-[#b7d5de]">{roleLabel}</p>
            </div>
          </Link>
          {canUseGlobalTools && <NotificationsBell />}
        </div>
        <p className="mb-3 truncate px-2 text-[11px] text-[#b7d5de]">{userEmail}</p>
        <LogoutButton />
      </div>
    </aside>
  );
}

function isActiveLink(pathname: string, href: string) {
  if (href === "/clients" || href === "/dashboard" || href === "/manager" || href === "/chat") return pathname === href;
  if (href === "/artistes") return pathname === href || /^\/artistes\/[^/]+/.test(pathname);
  if (href === "/projets") return pathname === href || /^\/projets\/[^/]+/.test(pathname);
  if (href === "/projets-internes") return pathname === href || pathname.startsWith("/projets-internes/");
  return pathname === href || pathname.startsWith(`${href}/`);
}
