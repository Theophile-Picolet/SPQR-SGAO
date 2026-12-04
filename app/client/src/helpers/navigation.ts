import {
  Bell,
  ClipboardList,
  Clock3,
  FileText,
  LayoutDashboard,
  type LucideIcon,
  Shield,
  Users,
} from "lucide-react";

export type Role = "consultant" | "manager" | "admin";

export type SubLink = { label: string; href: string };

export type NavLink = SubLink & { icon: LucideIcon };

// An entry of the menu: a link, or a heading with links under it (Administration)
export type NavEntry =
  | ({ kind: "link" } & NavLink)
  | { kind: "group"; label: string; icon: LucideIcon; links: SubLink[] };

// Provisional addresses: the pages do not exist yet. They are written here only, so that giving the real
// route to a page is a change of one line.
const DASHBOARD: NavLink = {
  label: "Tableau de bord",
  href: "/dashboard",
  icon: LayoutDashboard,
};
const MY_REFERENCES: NavLink = {
  label: "Mes références",
  href: "/mes-references",
  icon: FileText,
};
const MY_REQUESTS: NavLink = {
  label: "Mes demandes",
  href: "/mes-demandes",
  icon: ClipboardList,
};
const PENDING_REQUESTS: NavLink = {
  label: "Demandes en attente",
  href: "/demandes-en-attente",
  icon: Clock3,
};
const MY_CONSULTANTS: NavLink = {
  label: "Mes consultants",
  href: "/mes-consultants",
  icon: Users,
};
// Also the destination of the bell of the top bar
export const NOTIFICATIONS: NavLink = {
  label: "Notifications",
  href: "/notifications",
  icon: Bell,
};

const link = (item: NavLink): NavEntry => ({ kind: "link", ...item });

const ADMINISTRATION: NavEntry = {
  kind: "group",
  label: "Administration",
  icon: Shield,
  links: [
    { label: "Utilisateurs", href: "/administration/utilisateurs" },
    { label: "Nomenclatures", href: "/administration/nomenclatures" },
    { label: "Références", href: "/administration/references" },
    { label: "Commentaires", href: "/administration/commentaires" },
  ],
};

// What each role sees in the menu, in the order of the mockups
export function getNavigation(role: Role): NavEntry[] {
  switch (role) {
    case "consultant":
      return [DASHBOARD, MY_REFERENCES, MY_REQUESTS, NOTIFICATIONS].map(link);
    case "manager":
      return [
        DASHBOARD,
        MY_REFERENCES,
        MY_REQUESTS,
        PENDING_REQUESTS,
        MY_CONSULTANTS,
        NOTIFICATIONS,
      ].map(link);
    case "admin":
      return [
        ...[DASHBOARD, MY_REFERENCES, PENDING_REQUESTS, NOTIFICATIONS].map(
          link,
        ),
        ADMINISTRATION,
      ];
  }
}

// The link of the open page is highlighted, and so are the links of its sub-pages
// ("/mes-references/12" highlights "Mes références")
export function isCurrentPath(current: string, href: string): boolean {
  return current === href || current.startsWith(`${href}/`);
}
