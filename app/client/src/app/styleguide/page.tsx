import { Plus, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import Avatar from "@/components/Avatar";
import AvatarStack from "@/components/AvatarStack";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import ComparisonTable from "@/components/ComparisonTable";
import ConsultantCard from "@/components/ConsultantCard";
import DateField from "@/components/DateField";
import ErrorBanner from "@/components/ErrorBanner";
import RestrictionNote from "@/components/RestrictionNote";
import SelectField from "@/components/SelectField";
import SummaryPill from "@/components/SummaryPill";
import TabBar from "@/components/TabBar";
import TextAreaField from "@/components/TextAreaField";
import TextField from "@/components/TextField";
import { classNames } from "@/helpers/classNames";
import {
  ConfirmDemo,
  MenuDemo,
  ModalDemo,
  ReferenceCardsDemo,
  TableDemo,
} from "./InteractiveDemos";
import PaginationDemo from "./PaginationDemo";
import "@/styles/styleguide.css";

export const metadata: Metadata = { title: "Styleguide | SGAO" };

// Medium glass, like the table of the mockups; "bare" leaves the content on the page background
function Section({
  title,
  bare = false,
  children,
}: {
  title: string;
  bare?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={classNames(
        "styleguide__section",
        !bare && "surface surface--medium",
      )}
    >
      <h2 className="text-h2">{title}</h2>
      {children}
    </section>
  );
}

// Every component of the design system, to check it by eye while developing.
export default function StyleguidePage() {
  return (
    <div className="page-bg">
      <main className="styleguide">
        <h1 className="text-h1">Styleguide</h1>
        <p className="text-body">
          Les briques de l'interface, sur le fond en verre de l'application.
        </p>

        <Section title="Typographie">
          <p className="text-h1">Titre 1 : Suivi des références</p>
          <p className="text-h2">Titre 2 : Tableau de bord</p>
          <p className="text-body">Corps : le texte courant des pages.</p>
          <p className="text-small">Petit : informations secondaires.</p>
          <p className="text-label">Libellé : champs et en-têtes</p>
          <p className="text-meta">Méta : dates et compteurs</p>
        </Section>

        <Section title="Surfaces en verre" bare>
          <div className="styleguide__row">
            <div className="styleguide__sample surface surface--strong">
              Forte (connexion, modales)
            </div>
            <div className="styleguide__sample surface surface--medium">
              Moyenne (barre latérale, tableau)
            </div>
            <div className="styleguide__sample surface surface--light">
              Légère (barre supérieure)
            </div>
          </div>
        </Section>

        <Section title="Ombres" bare>
          <div className="styleguide__row styleguide__row--spaced">
            <div className="styleguide__sample surface surface--light surface--shadow-light">
              Légère (barre supérieure, filtres)
            </div>
            <div className="styleguide__sample surface surface--medium surface--shadow-marked">
              Marquée (barre latérale, tableau, cartes)
            </div>
            <div className="styleguide__sample surface surface--strong styleguide__sample--login">
              Connexion
            </div>
            <div className="styleguide__sample surface surface--strong styleguide__sample--modal">
              Modale
            </div>
            <div className="styleguide__sample surface surface--strong styleguide__sample--sheet">
              Tiroir mobile
            </div>
          </div>
        </Section>

        <Section title="Boutons">
          <div className="styleguide__row">
            <Button variant="primary">
              <Plus aria-hidden="true" size={15} />
              Action primaire
            </Button>
            <Button variant="secondary">
              <SlidersHorizontal aria-hidden="true" size={15} />
              Action secondaire
            </Button>
            <Button variant="ghost">
              <RotateCcw aria-hidden="true" size={13} />
              Réinitialiser
            </Button>
            <Button variant="destructive">Retirer la référence</Button>
            <Button variant="primary" disabled>
              Désactivé
            </Button>
          </div>
          <div className="styleguide__row">
            <Button variant="primary" size="large">
              Créer
            </Button>
            <Button variant="ghost" size="large">
              Annuler
            </Button>
          </div>
          <Button variant="primary" size="large" block>
            Pleine largeur
          </Button>
        </Section>

        <Section title="Champs">
          <div className="styleguide__fields">
            <TextField
              label="Collectivité"
              required
              placeholder="Ex. Ville de Lyon"
            />
            <TextField
              label="Email pro"
              type="email"
              placeholder="prenom.nom@spqr-conseil.fr"
            />
            <TextField
              label="Montant HT"
              type="number"
              defaultValue="-100"
              error="Le montant doit être positif"
            />
            <SelectField
              label="Division"
              required
              placeholder="Sélectionner..."
            >
              <option value="1">Conseil</option>
              <option value="2">Audit</option>
            </SelectField>
            <DateField label="Date d'envoi" required />
            <TextField
              label="Désactivé"
              disabled
              defaultValue="Non modifiable"
            />
          </div>
          <TextAreaField
            label="Notes"
            placeholder="Informations complémentaires..."
          />
        </Section>

        <Section title="Badges de résultat">
          <div className="styleguide__row">
            <Badge result="won">Remportée</Badge>
            <Badge result="lost">Perdue</Badge>
            <Badge result="progress">En cours</Badge>
            <Badge result="hold">En suspens</Badge>
          </div>
        </Section>

        <Section title="Pastilles de résumé">
          <div className="styleguide__row">
            <SummaryPill value={6} label="références" />
            <SummaryPill value={4} label="consultants" />
            <SummaryPill value={4} label="demandes en attente" />
          </div>
        </Section>

        <Section title="Avatars">
          <div className="styleguide__row">
            <Avatar name="Léa Petit" size="s" />
            <Avatar name="Léa Petit" size="m" />
            <Avatar name="Léa Petit" size="l" />
            <AvatarStack
              names={["Léa Petit", "Marc Dupont", "Sara Nguyen"]}
              max={2}
            />
          </div>
        </Section>

        <Section title="Bannières">
          <ErrorBanner>
            Ce compte est désactivé. Contactez votre administrateur pour le
            réactiver.
          </ErrorBanner>
          <RestrictionNote>
            Décision réservée à l'administrateur
          </RestrictionNote>
        </Section>

        <Section title="Onglets de l'administration">
          <TabBar
            label="Administration"
            current="#utilisateurs"
            items={[
              { label: "Utilisateurs", href: "#utilisateurs" },
              { label: "Nomenclatures", href: "#nomenclatures" },
              { label: "Références", href: "#references" },
              { label: "Commentaires", href: "#commentaires" },
            ]}
          />
        </Section>

        <Section title="Pagination">
          <PaginationDemo pageCount={20} />
          <PaginationDemo pageCount={3} />
        </Section>

        <Section title="Modales">
          <div className="styleguide__row">
            <ModalDemo />
            <ConfirmDemo />
          </div>
        </Section>

        <Section title="Menu ⋯ et tags de rôle">
          <MenuDemo />
        </Section>

        <Section title="Tableau : colonne Actions et compte désactivé">
          <TableDemo />
        </Section>

        <Section title="Cartes de référence (mobile)">
          <ReferenceCardsDemo />
        </Section>

        <Section title="Carte consultant">
          <ConsultantCard
            name="Marie Dubois"
            jobTitle="Chargée d'affaires"
            info="3 références · 1 demande en attente"
          />
        </Section>

        <Section title="Gabarit de page">
          <p className="text-body">
            Menu par rôle, barre supérieure et tiroir mobile, avec un rôle
            simulé : <Link href="/styleguide/gabarit">ouvrir le gabarit</Link>.
          </p>
        </Section>

        <Section title="Comparaison valeur actuelle / proposée">
          <ComparisonTable
            label="Modifications demandées"
            rows={[
              { field: "Montant", current: "16 200 €", proposed: "18 500 €" },
              { field: "Résultat", current: "En cours", proposed: "Remportée" },
            ]}
          />
        </Section>
      </main>
    </div>
  );
}
