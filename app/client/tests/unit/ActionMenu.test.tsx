import { fireEvent, render, screen } from "@testing-library/react";
import ActionMenu from "@/components/ActionMenu";

function renderMenu() {
  const onView = jest.fn();
  const onRemove = jest.fn();
  render(
    <>
      <button type="button">Ailleurs</button>
      <ActionMenu
        label="Actions pour la référence"
        items={[
          {
            label: "Voir le détail",
            roleTag: "Affecté / Admin",
            onSelect: onView,
          },
          { label: "Modifier", onSelect: jest.fn() },
          { label: "Retirer la référence", danger: true, onSelect: onRemove },
        ]}
      />
    </>,
  );
  const trigger = screen.getByRole("button", {
    name: "Actions pour la référence",
  });
  return { trigger, onView, onRemove };
}

describe("ActionMenu", () => {
  it("is closed at first and announces that its button opens a menu", () => {
    const { trigger } = renderMenu();
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens with the first item focused", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("menu", { name: "Actions pour la référence" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);
    expect(
      screen.getByRole("menuitem", { name: "Voir le détail" }),
    ).toHaveFocus();
  });

  it("gives the role tag as the description of the item", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    expect(
      screen.getByRole("menuitem", { name: "Voir le détail" }),
    ).toHaveAccessibleDescription("Affecté / Admin");
    expect(
      screen.getByRole("menuitem", { name: "Modifier" }),
    ).not.toHaveAccessibleDescription();
  });

  it("marks the destructive item", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    expect(
      screen.getByRole("menuitem", { name: "Retirer la référence" }),
    ).toHaveClass("hoverable--danger");
  });

  it("runs the action of the chosen item and closes", () => {
    const { trigger, onView, onRemove } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("menuitem", { name: "Voir le détail" }));
    expect(onView).toHaveBeenCalledTimes(1);
    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes on a second click on the button", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes on Escape and gives the focus back to the button", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.keyDown(
      screen.getByRole("menuitem", { name: "Voir le détail" }),
      {
        key: "Escape",
      },
    );
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("moves with the arrow keys, around the list", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    const [first, second, last] = screen.getAllByRole("menuitem");
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: "ArrowUp" });
    fireEvent.keyDown(first, { key: "ArrowUp" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: "ArrowDown" });
    expect(first).toHaveFocus();
  });

  it("goes to the first and last items with Home and End", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    const [first, , last] = screen.getAllByRole("menuitem");
    fireEvent.keyDown(first, { key: "End" });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: "Home" });
    expect(first).toHaveFocus();
  });

  it("closes when the user clicks elsewhere", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByRole("button", { name: "Ailleurs" }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("stays open when the user presses inside the menu", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByRole("menu"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("closes on Tab, so that the focus is not left in a hidden list", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.keyDown(
      screen.getByRole("menuitem", { name: "Voir le détail" }),
      {
        key: "Tab",
      },
    );
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("ActionMenu: where the list is drawn", () => {
  it("draws the list at the end of the page, not inside the component", () => {
    const { container } = render(
      <ActionMenu
        label="Actions"
        items={[{ label: "Modifier", onSelect: jest.fn() }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const menu = screen.getByRole("menu");
    expect(container).not.toContainElement(menu);
    expect(menu.parentElement).toBe(document.body);
    // jsdom has no layout: the button is at 0, so the list is placed 4px under it
    expect(menu).toHaveStyle({ top: "4px" });
  });

  it("draws the list inside the open modal that holds the menu", () => {
    render(
      <dialog open>
        <ActionMenu
          label="Actions"
          items={[{ label: "Modifier", onSelect: jest.fn() }]}
        />
      </dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getByRole("menu").parentElement).toBe(
      document.querySelector("dialog"),
    );
  });

  it("closes when the page scrolls or the window is resized", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.scroll(document);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent(window, new Event("resize"));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("stays open when the list itself scrolls", () => {
    const { trigger } = renderMenu();
    fireEvent.click(trigger);
    fireEvent.scroll(screen.getByRole("menu"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
});

describe("ActionMenu: side of the list", () => {
  const items = [{ label: "Modifier", onSelect: jest.fn() }];
  const open = (align?: "start" | "end") => {
    render(<ActionMenu label="Actions" items={items} align={align} />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    return screen.getByRole("menu");
  };

  it("ends under the right edge of the button by default", () => {
    const menu = open();
    expect(menu.style.right).not.toBe("");
    expect(menu.style.left).toBe("");
  });

  it("starts under the left edge of the button with align start", () => {
    const menu = open("start");
    expect(menu.style.left).not.toBe("");
    expect(menu.style.right).toBe("");
  });
});
