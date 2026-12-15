import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import type { Metadata } from "next";
import Navbar from "@/components/navbar/Navbar";
import TopBar from "@/components/topbar/TopBar";
import "./styleguide.css";

export const metadata: Metadata = { title: "Styleguide | SGAO" };

const STATS = [
  { label: "Total références", value: 127, tone: "" },
  { label: "Remportées", value: 58, tone: "won" },
  { label: "Perdues", value: 34, tone: "lost" },
  { label: "En cours", value: 35, tone: "progress" },
];

const FILTERS = ["Collectivité", "Division", "Résultat", "Année", "Montant"];

const ROWS = [
  {
    community: "Métropole de Lyon",
    subject: "Analyse financière du budget",
    division: "Finances",
    amount: "16 200 €",
    year: 2024,
    result: "progress",
    label: "En cours",
  },
  {
    community: "Ville de Nantes",
    subject: "Audit organisationnel RH",
    division: "RH",
    amount: "24 500 €",
    year: 2024,
    result: "won",
    label: "Remportée",
  },
  {
    community: "CC du Pays de Fayence",
    subject: "Schéma directeur numérique",
    division: "Numérique",
    amount: "9 800 €",
    year: 2023,
    result: "lost",
    label: "Perdue",
  },
  {
    community: "Conseil Départemental 33",
    subject: "Étude de mobilité territoriale",
    division: "Mobilité",
    amount: "31 000 €",
    year: 2024,
    result: "hold",
    label: "En suspens",
  },
  {
    community: "Ville de Rennes",
    subject: "Optimisation achats publics",
    division: "Achats",
    amount: "18 400 €",
    year: 2023,
    result: "won",
    label: "Remportée",
  },
  {
    community: "Métropole de Bordeaux",
    subject: "Refonte système d'information",
    division: "SI",
    amount: "42 000 €",
    year: 2024,
    result: "progress",
    label: "En cours",
  },
];

// Page 02 tableau de bord recréée en dur avec Navbar et TopBar (mobile, tablette et desktop),
// pour vérifier à l'oeil que les variables CSS correspondent à la maquette.
export default function StyleguidePage() {
  return (
    <div className="styleguide">
      <Navbar />
      <div className="styleguide__main">
        <TopBar />
        <main className="styleguide__content">
          <section className="styleguide__kpi">
            <div className="styleguide__hero">
              <h1>
                <span className="styleguide__mobile">Références</span>
                <span className="styleguide__desktop">
                  Tableau de bord des références
                </span>
              </h1>
              <p>
                <span className="styleguide__mobile">
                  127 dossiers suivis cette année
                </span>
                <span className="styleguide__desktop">
                  Vue d'ensemble des appels d'offres suivis par le groupe
                </span>
              </p>
            </div>
            <div className="styleguide__stats">
              {STATS.map(({ label, value, tone }) => (
                <div key={label} className="styleguide__stat">
                  <p>{label}</p>
                  <p
                    className={`styleguide__stat-value${tone ? ` styleguide__stat-value--${tone}` : ""}`}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="styleguide__filters" aria-label="Filtres">
            <button type="button" className="styleguide__toggle">
              <SlidersHorizontal aria-hidden="true" />
              Filtres
            </button>
            <div className="styleguide__filters-group">
              {FILTERS.map((name) => (
                <button key={name} type="button" className="styleguide__filter">
                  {name}
                  <ChevronDown aria-hidden="true" />
                </button>
              ))}
              <button type="button" className="styleguide__reset">
                <RotateCcw aria-hidden="true" />
                Réinitialiser
              </button>
            </div>
            <button type="button" className="styleguide__new">
              <Plus aria-hidden="true" />
              Nouvelle référence
            </button>
          </section>

          <section className="styleguide__results">
            <ul className="styleguide__cards">
              {ROWS.map((row) => (
                <li key={row.community} className="styleguide__card">
                  <div className="styleguide__card-head">
                    <p className="styleguide__card-community">
                      {row.community}
                    </p>
                    <span
                      className={`styleguide__pill styleguide__pill--${row.result}`}
                    >
                      {row.label}
                    </span>
                  </div>
                  <p className="styleguide__card-subject">{row.subject}</p>
                  <div className="styleguide__card-meta">
                    <span>{row.amount}</span>
                    <span>{row.year}</span>
                  </div>
                  <div className="styleguide__card-foot">
                    <span className="styleguide__team" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <button
                      type="button"
                      className="styleguide__actions"
                      aria-label={`Actions pour ${row.community}`}
                    >
                      <Ellipsis aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="styleguide__table-wrap">
              <table className="styleguide__table">
                <thead>
                  <tr>
                    <th scope="col">Collectivité</th>
                    <th scope="col">Sujet</th>
                    <th scope="col">Division</th>
                    <th scope="col">Montant</th>
                    <th scope="col">Année</th>
                    <th scope="col">Résultat</th>
                    <th scope="col">Affectés</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr key={row.community}>
                      <th scope="row">{row.community}</th>
                      <td>{row.subject}</td>
                      <td>{row.division}</td>
                      <td>{row.amount}</td>
                      <td>{row.year}</td>
                      <td>
                        <span
                          className={`styleguide__pill styleguide__pill--${row.result}`}
                        >
                          {row.label}
                        </span>
                      </td>
                      <td>
                        <span className="styleguide__team" aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="styleguide__actions"
                          aria-label={`Actions pour ${row.community}`}
                        >
                          <Ellipsis aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <nav aria-label="Pagination" className="styleguide__pagination">
              <ul>
                <li>
                  <button type="button" aria-label="Page précédente">
                    <ChevronLeft aria-hidden="true" />
                  </button>
                </li>
                {[1, 2, 3].map((page) => (
                  <li key={page}>
                    <button
                      type="button"
                      aria-current={page === 1 ? "page" : undefined}
                    >
                      {page}
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" aria-label="Page suivante">
                    <ChevronRight aria-hidden="true" />
                  </button>
                </li>
              </ul>
            </nav>
          </section>
        </main>
      </div>
    </div>
  );
}
