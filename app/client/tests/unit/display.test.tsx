import { render, screen } from "@testing-library/react";
import Avatar from "@/components/Avatar";
import AvatarStack from "@/components/AvatarStack";
import Badge from "@/components/Badge";
import ErrorBanner from "@/components/ErrorBanner";
import RestrictionNote from "@/components/RestrictionNote";
import SummaryPill from "@/components/SummaryPill";
import TabBar from "@/components/TabBar";

describe("Badge", () => {
  it.each(["won", "lost", "progress", "hold"] as const)(
    "applies the %s colours",
    (result) => {
      render(<Badge result={result}>Texte</Badge>);
      expect(screen.getByText("Texte")).toHaveClass("pill", `pill--${result}`);
    },
  );
});

describe("SummaryPill", () => {
  it("shows the value in bold, then its label", () => {
    render(<SummaryPill value={6} label="références" />);
    expect(screen.getByText("6").tagName).toBe("STRONG");
    expect(screen.getByText("références", { exact: false })).toHaveTextContent(
      "6 références",
    );
  });
});

describe("Avatar", () => {
  it("shows the initials and gives the full name to screen readers", () => {
    render(<Avatar name="Léa Petit" />);
    const avatar = screen.getByRole("img", { name: "Léa Petit" });
    expect(avatar).toHaveTextContent("LP");
    expect(avatar).toHaveClass("avatar", "avatar--m");
  });

  it.each(["s", "l"] as const)("has a %s size", (size) => {
    render(<Avatar name="Léa Petit" size={size} />);
    expect(screen.getByRole("img")).toHaveClass(`avatar--${size}`);
  });
});

describe("AvatarStack", () => {
  const team = ["Léa Petit", "Marc Dupont", "Sara Nguyen", "Tom Roux"];

  it("shows everyone when the team fits", () => {
    render(<AvatarStack names={team.slice(0, 2)} max={3} />);
    expect(screen.getAllByRole("img")).toHaveLength(2);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it("counts the people left out, and names them for screen readers", () => {
    render(<AvatarStack names={team} max={2} />);
    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(
      screen.getByRole("img", { name: "Sara Nguyen, Tom Roux" }),
    ).toHaveTextContent("+2");
  });
});

describe("ErrorBanner", () => {
  it("is announced when it appears", () => {
    render(<ErrorBanner>Compte désactivé</ErrorBanner>);
    expect(screen.getByRole("alert")).toHaveTextContent("Compte désactivé");
  });
});

describe("RestrictionNote", () => {
  it("is plain text, not an alert", () => {
    render(<RestrictionNote>Réservé à l'administrateur</RestrictionNote>);
    expect(screen.getByText("Réservé à l'administrateur")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("TabBar", () => {
  const items = [
    { label: "Utilisateurs", href: "/admin/users" },
    { label: "Nomenclatures", href: "/admin/lists" },
  ];

  it("is a navigation of links", () => {
    render(
      <TabBar label="Administration" items={items} current="/admin/users" />,
    );
    const nav = screen.getByRole("navigation", { name: "Administration" });
    expect(nav).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Nomenclatures" })).toHaveAttribute(
      "href",
      "/admin/lists",
    );
  });

  it("marks only the open page as current", () => {
    render(
      <TabBar label="Administration" items={items} current="/admin/lists" />,
    );
    expect(screen.getByRole("link", { name: "Nomenclatures" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByRole("link", { name: "Utilisateurs" }),
    ).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Nomenclatures" })).toHaveClass(
      "tab-bar__item--active",
    );
  });
});
