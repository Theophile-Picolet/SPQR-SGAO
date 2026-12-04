import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import AppShell from "@/components/layout/AppShell";
import { getNavigation, isCurrentPath, type Role } from "@/helpers/navigation";

const USER = { name: "Marie Petit", jobTitle: "Chargée d'affaires" };

function renderShell(props: Partial<ComponentProps<typeof AppShell>> = {}) {
  const onLogout = jest.fn();
  const view = render(
    <AppShell
      userRole="consultant"
      user={USER}
      current="/dashboard"
      onLogout={onLogout}
      {...props}
    >
      <p>Contenu de la page</p>
    </AppShell>,
  );
  return { onLogout, ...view };
}

describe("getNavigation", () => {
  const labels = (role: Role) =>
    getNavigation(role).map((entry) => entry.label);

  it("lists the entries of a consultant", () => {
    expect(labels("consultant")).toEqual([
      "Tableau de bord",
      "Mes références",
      "Mes demandes",
      "Notifications",
    ]);
  });

  it("adds the requests to validate and the consultants for a manager", () => {
    expect(labels("manager")).toEqual([
      "Tableau de bord",
      "Mes références",
      "Mes demandes",
      "Demandes en attente",
      "Mes consultants",
      "Notifications",
    ]);
  });

  it("ends with the Administration group for an admin, without personal requests", () => {
    expect(labels("admin")).toEqual([
      "Tableau de bord",
      "Mes références",
      "Demandes en attente",
      "Notifications",
      "Administration",
    ]);
    expect(getNavigation("admin").at(-1)).toMatchObject({ kind: "group" });
  });
});

describe("isCurrentPath", () => {
  it("matches the page and its sub-pages, not a page that only starts the same", () => {
    expect(isCurrentPath("/mes-references", "/mes-references")).toBe(true);
    expect(isCurrentPath("/mes-references/12", "/mes-references")).toBe(true);
    expect(isCurrentPath("/mes-references-archivees", "/mes-references")).toBe(
      false,
    );
  });
});

describe("AppShell menu", () => {
  it("shows the links of the role and marks the open page", () => {
    renderShell({ userRole: "manager", current: "/demandes-en-attente" });
    const nav = screen.getByRole("navigation", {
      name: "Navigation principale",
    });
    expect(within(nav).getAllByRole("link")).toHaveLength(6);
    expect(
      within(nav).getByRole("link", { name: "Demandes en attente" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(nav).getByRole("link", { name: "Notifications" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("highlights a link for its sub-pages", () => {
    renderShell({ current: "/mes-references/12" });
    expect(
      screen.getByRole("link", { name: "Mes références" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("shows the Administration heading with its links under it for an admin", () => {
    renderShell({
      userRole: "admin",
      user: { name: "Sophie Durand", jobTitle: "Administrateur" },
      current: "/administration/nomenclatures",
    });
    expect(screen.getByText("Administration")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Administration" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Utilisateurs" })).toHaveAttribute(
      "href",
      "/administration/utilisateurs",
    );
    expect(screen.getByRole("link", { name: "Nomenclatures" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("shows the user and signs out", () => {
    const { onLogout } = renderShell();
    expect(screen.getByText("Chargée d'affaires")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("renders the page in the content zone", () => {
    renderShell();
    expect(screen.getByRole("main")).toHaveTextContent("Contenu de la page");
  });
});

describe("AppShell top bar", () => {
  // The menu and the bell both lead to the notifications; the bell is the one of the top bar
  const bell = () =>
    screen
      .getAllByRole("link", { name: /^Notifications/ })
      .find((link) => link.classList.contains("topbar__bell"));

  it("shows the unread count in the name of the bell, with a dot", () => {
    renderShell({ unreadCount: 3 });
    expect(bell()).toHaveAccessibleName("Notifications, 3 non lues");
    expect(bell()).toHaveAttribute("href", "/notifications");
    expect(bell()?.querySelector(".topbar__dot")).not.toBeNull();
  });

  it("uses the singular for one notification", () => {
    renderShell({ unreadCount: 1 });
    expect(bell()).toHaveAccessibleName("Notifications, 1 non lue");
  });

  it("has no dot when there is nothing to read", () => {
    renderShell({ unreadCount: 0 });
    expect(bell()).toHaveAccessibleName("Notifications");
    expect(bell()?.querySelector(".topbar__dot")).toBeNull();
  });

  it("sends the trimmed search to the page", () => {
    const onSearch = jest.fn();
    renderShell({ onSearch });
    const field = screen.getByRole("searchbox", {
      name: "Rechercher une référence",
    });
    fireEvent.change(field, { target: { value: "  Lyon  " } });
    fireEvent.submit(field);
    expect(onSearch).toHaveBeenCalledWith("Lyon");
  });
});

describe("AppShell drawer", () => {
  const menuButton = () =>
    screen.getByRole("button", { name: "Ouvrir le menu" });
  const sidebar = () => screen.getByRole("complementary");

  it("is closed at first and opens with the menu button", () => {
    renderShell();
    expect(sidebar()).toHaveAttribute("data-open", "false");
    expect(menuButton()).toHaveAttribute("aria-expanded", "false");
    expect(menuButton()).toHaveAttribute("aria-controls", sidebar().id);

    fireEvent.click(menuButton());
    expect(sidebar()).toHaveAttribute("data-open", "true");
    expect(menuButton()).toHaveAttribute("aria-expanded", "true");
  });

  it("moves the focus to the first link when it opens", () => {
    renderShell();
    fireEvent.click(menuButton());
    expect(screen.getByRole("link", { name: "Tableau de bord" })).toHaveFocus();
  });

  it("closes on Escape and gives the focus back to the menu button", () => {
    renderShell();
    fireEvent.click(menuButton());
    fireEvent.keyDown(screen.getByRole("link", { name: "Tableau de bord" }), {
      key: "Escape",
    });
    expect(sidebar()).toHaveAttribute("data-open", "false");
    expect(menuButton()).toHaveFocus();
  });

  it("closes on a click on the dark layer", () => {
    const { container } = renderShell();
    expect(container.querySelector(".drawer-backdrop")).toBeNull();
    fireEvent.click(menuButton());
    const backdrop = container.querySelector(".drawer-backdrop");
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop as Element);
    expect(sidebar()).toHaveAttribute("data-open", "false");
    expect(container.querySelector(".drawer-backdrop")).toBeNull();
  });

  it("closes when a link is followed", () => {
    renderShell();
    fireEvent.click(menuButton());
    fireEvent.click(screen.getByRole("link", { name: "Mes références" }));
    expect(sidebar()).toHaveAttribute("data-open", "false");
  });
});
