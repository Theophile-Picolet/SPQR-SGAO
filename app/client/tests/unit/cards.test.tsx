import { fireEvent, render, screen, within } from "@testing-library/react";
import ComparisonTable from "@/components/ComparisonTable";
import ConsultantCard from "@/components/ConsultantCard";
import IconButton from "@/components/IconButton";
import InfoBanner from "@/components/InfoBanner";
import ReferenceCard from "@/components/ReferenceCard";
import StateLabel from "@/components/StateLabel";

describe("IconButton", () => {
  it("is named by its label and does not submit a form by default", () => {
    const onClick = jest.fn();
    render(
      <IconButton label="Fermer" onClick={onClick}>
        <svg aria-hidden="true" />
      </IconButton>,
    );
    const button = screen.getByRole("button", { name: "Fermer" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("icon-button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("InfoBanner", () => {
  it("shows the explanation without announcing it as an alert", () => {
    render(<InfoBanner>La référence sera désactivée.</InfoBanner>);
    expect(
      screen.getByText("La référence sera désactivée."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("StateLabel", () => {
  it("says Actif in green for an active record", () => {
    render(<StateLabel active />);
    expect(screen.getByText("Actif", { exact: false })).toHaveClass(
      "state-label--active",
    );
  });

  it("says Désactivé in grey otherwise", () => {
    render(<StateLabel active={false} />);
    expect(screen.getByText("Désactivé", { exact: false })).toHaveClass(
      "state-label--inactive",
    );
  });
});

describe("ConsultantCard", () => {
  it("shows the avatar, the name, the role and the figures", () => {
    render(
      <ConsultantCard
        name="Marie Dubois"
        jobTitle="Chargée d'affaires"
        info="3 références · 1 demande en attente"
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Marie Dubois" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Marie Dubois" })).toHaveTextContent(
      "MD",
    );
    expect(screen.getByText("Chargée d'affaires")).toBeInTheDocument();
    expect(
      screen.getByText("3 références · 1 demande en attente"),
    ).toBeInTheDocument();
  });
});

describe("ReferenceCard", () => {
  const props = {
    community: "Métropole de Lyon",
    subject: "Analyse financière du budget",
    result: "progress" as const,
    amount: 16200,
    year: 2024,
    consultants: ["Marie Dubois", "Léa Petit"],
  };

  it("shows the community, the subject, the result, the figures and the team", () => {
    render(<ReferenceCard {...props} />);
    const card = screen.getByRole("article");
    expect(
      within(card).getByRole("heading", { name: "Métropole de Lyon" }),
    ).toBeInTheDocument();
    expect(
      within(card).getByText("Analyse financière du budget"),
    ).toBeInTheDocument();
    expect(within(card).getByText("En cours")).toHaveClass("pill--progress");
    expect(card).toHaveTextContent(/16\s200\s€/);
    expect(within(card).getByText("2024")).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "Marie Dubois" }),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "Léa Petit" }),
    ).toBeInTheDocument();
  });

  it("writes the result in words for each status", () => {
    render(<ReferenceCard {...props} result="won" />);
    expect(screen.getByText("Remportée")).toHaveClass("pill--won");
  });

  it("has no arrow without onOpen", () => {
    render(<ReferenceCard {...props} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("opens the detail with the arrow, named after the community", () => {
    const onOpen = jest.fn();
    render(<ReferenceCard {...props} onOpen={onOpen} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Voir le détail : Métropole de Lyon",
      }),
    );
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("ComparisonTable", () => {
  it("shows the field with its current and proposed values", () => {
    render(
      <ComparisonTable
        label="Modifications demandées"
        rows={[
          { field: "Montant", current: "16 200 €", proposed: "18 500 €" },
          { field: "Résultat", current: "En cours", proposed: "Remportée" },
        ]}
      />,
    );
    const table = screen.getByRole("table", {
      name: "Modifications demandées",
    });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["Champ", "Valeur actuelle", "Valeur proposée"]);
    const row = within(table).getByRole("row", { name: /Montant/ });
    expect(within(row).getByRole("rowheader")).toHaveTextContent("Montant");
    expect(within(row).getByText("16 200 €")).toBeInTheDocument();
    expect(within(row).getByText("18 500 €")).toHaveClass(
      "comparison__proposed",
    );
  });
});
