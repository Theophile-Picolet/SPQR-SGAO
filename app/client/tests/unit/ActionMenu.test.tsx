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
