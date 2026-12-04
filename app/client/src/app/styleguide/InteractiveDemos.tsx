"use client";

import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import ActionMenu, { type ActionMenuItem } from "@/components/ActionMenu";
import Button from "@/components/Button";
import ConfirmDialog from "@/components/ConfirmDialog";
import InfoBanner from "@/components/InfoBanner";
import Modal from "@/components/Modal";
import ReferenceCard from "@/components/ReferenceCard";
import StateLabel from "@/components/StateLabel";
import TextField from "@/components/TextField";

// The style guide is a server page: what needs state or handlers (modals, menus) lives in these client components.

// Says which action was chosen, so that the menus can be tried without a backend
function useLastAction() {
  const [last, setLast] = useState("aucune");
  const pick = (name: string) => () => setLast(name);
  const status = (
    <p className="text-meta" role="status">
      Dernière action choisie : {last}
    </p>
  );
  return { pick, status };
}

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Ouvrir la modale
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nouvel utilisateur"
        footer={
          <>
            <Button variant="ghost" size="large" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button size="large" onClick={() => setOpen(false)}>
              Créer
            </Button>
          </>
        }
      >
        <TextField label="Nom complet" required />
        <TextField label="Email pro" type="email" required />
      </Modal>
    </>
  );
}

export function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <>
      <Button
        variant="destructive"
        onClick={() => {
          setDone(false);
          setOpen(true);
        }}
      >
        Retirer la référence
      </Button>
      {done && <p className="text-meta">Référence retirée (démonstration).</p>}
      <ConfirmDialog
        open={open}
        title="Retirer la référence"
        confirmLabel="Retirer la référence"
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setDone(true);
          setOpen(false);
        }}
      >
        <InfoBanner>
          La référence sera désactivée : masquée des listes, mais conservée.
          Vous pourrez la réactiver depuis Administration &gt; Références.
        </InfoBanner>
      </ConfirmDialog>
    </>
  );
}

export function MenuDemo() {
  const { pick, status } = useLastAction();
  const items: ActionMenuItem[] = [
    {
      label: "Voir le détail",
      icon: <Eye aria-hidden="true" />,
      roleTag: "Affecté / Admin",
      onSelect: pick("Voir le détail"),
    },
    {
      label: "Modifier",
      icon: <Pencil aria-hidden="true" />,
      roleTag: "Manager affecté / Admin",
      onSelect: pick("Modifier"),
    },
    {
      label: "Demander la suppression",
      icon: <Trash2 aria-hidden="true" />,
      roleTag: "Consultant / Manager affecté",
      onSelect: pick("Demander la suppression"),
    },
    {
      label: "Retirer la référence",
      icon: <EyeOff aria-hidden="true" />,
      roleTag: "Admin",
      danger: true,
      onSelect: pick("Retirer la référence"),
    },
  ];
  return (
    <>
      <div className="styleguide__row styleguide__row--between">
        <ActionMenu
          label="Actions (bouton à gauche)"
          items={items}
          align="start"
        />
        <ActionMenu label="Actions (bouton à droite)" items={items} />
      </div>
      {status}
    </>
  );
}

const USERS = [
  { name: "Marie Dubois", active: true },
  { name: "Thomas Bernard", active: false },
];

export function TableDemo() {
  const { pick, status } = useLastAction();
  return (
    <>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">État</th>
            <th scope="col" className="data-table__actions">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {USERS.map((user) => (
            <tr
              key={user.name}
              className={user.active ? undefined : "data-table__row--inactive"}
            >
              <td>{user.name}</td>
              <td>
                <StateLabel active={user.active} />
              </td>
              <td className="data-table__actions">
                <ActionMenu
                  label={`Actions pour ${user.name}`}
                  items={[
                    {
                      label: "Modifier",
                      icon: <Pencil aria-hidden="true" />,
                      onSelect: pick(`Modifier ${user.name}`),
                    },
                    user.active
                      ? {
                          label: "Désactiver le compte",
                          icon: <EyeOff aria-hidden="true" />,
                          danger: true,
                          onSelect: pick(`Désactiver ${user.name}`),
                        }
                      : {
                          label: "Réactiver le compte",
                          icon: <Eye aria-hidden="true" />,
                          onSelect: pick(`Réactiver ${user.name}`),
                        },
                  ]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {status}
    </>
  );
}

const REFERENCES = [
  {
    community: "Métropole de Lyon",
    subject: "Analyse financière du budget",
    result: "progress",
    amount: 16200,
    year: 2024,
    consultants: ["Marie Dubois", "Thomas Bernard", "Léa Petit"],
  },
  {
    community: "Ville de Nantes",
    subject: "Audit organisationnel RH",
    result: "won",
    amount: 24500,
    year: 2024,
    consultants: ["Marie Dubois", "Léa Petit"],
  },
  {
    community: "CC du Pays de Fayence",
    subject: "Schéma directeur numérique",
    result: "lost",
    amount: 9800,
    year: 2023,
    consultants: ["Thomas Bernard"],
  },
  {
    community: "Conseil Départemental 33",
    subject: "Étude de mobilité territoriale",
    result: "hold",
    amount: 31000,
    year: 2024,
    consultants: ["Marie Dubois", "Thomas Bernard", "Léa Petit", "Marc Dupont"],
  },
] as const;

export function ReferenceCardsDemo() {
  const { pick, status } = useLastAction();
  return (
    <>
      <div className="styleguide__cards">
        {REFERENCES.map((reference) => (
          <ReferenceCard
            key={reference.community}
            {...reference}
            consultants={[...reference.consultants]}
            onOpen={pick(`Voir le détail : ${reference.community}`)}
          />
        ))}
      </div>
      {status}
    </>
  );
}
