"use client";

import Link from "next/link";
import { useState } from "react";
import AppShell from "@/components/layout/AppShell";
import type { ShellUser } from "@/components/layout/Sidebar";
import SelectField from "@/components/SelectField";
import SummaryPill from "@/components/SummaryPill";
import type { Role } from "@/helpers/navigation";

// Simulated users, one per role, with the page the mockup of each role has open
const DEMO: Record<Role, { user: ShellUser; current: string }> = {
  consultant: {
    user: { name: "Marie Petit", jobTitle: "Chargée d'affaires" },
    current: "/dashboard",
  },
  manager: {
    user: { name: "Thomas Martin", jobTitle: "Manager" },
    current: "/demandes-en-attente",
  },
  admin: {
    user: { name: "Sophie Durand", jobTitle: "Administrateur" },
    current: "/dashboard",
  },
};

export default function ShellDemo() {
  const [role, setRole] = useState<Role>("consultant");
  const [message, setMessage] = useState("");

  return (
    <AppShell
      userRole={role}
      user={DEMO[role].user}
      current={DEMO[role].current}
      unreadCount={3}
      onLogout={() => setMessage("Déconnexion demandée")}
      onSearch={(query) => setMessage(`Recherche : "${query}"`)}
    >
      <h1 className="text-h1">Gabarit de page</h1>
      <section className="page-zone surface surface--medium surface--shadow-marked">
        <SelectField
          label="Rôle simulé"
          value={role}
          onChange={(event) => setRole(event.target.value as Role)}
        >
          <option value="consultant">Consultant</option>
          <option value="manager">Manager</option>
          <option value="admin">Administrateur</option>
        </SelectField>
        <p className="text-small" role="status">
          {message ||
            "Les liens du menu mènent à des pages qui n'existent pas encore."}
        </p>
        <SummaryPill value={3} label="notifications non lues" />
        <Link href="/styleguide">Retour au styleguide</Link>
      </section>
    </AppShell>
  );
}
