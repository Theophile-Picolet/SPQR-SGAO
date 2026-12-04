import { act, fireEvent, render, screen } from "@testing-library/react";
import ConfirmDialog from "@/components/ConfirmDialog";
import Modal from "@/components/Modal";

function renderModal(open: boolean, onClose = jest.fn()) {
  const ui = (isOpen: boolean) => (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Nouvel utilisateur"
      footer={<button type="button">Créer</button>}
    >
      <p>Contenu</p>
    </Modal>
  );
  const view = render(ui(open));
  return {
    ...view,
    onClose,
    setOpen: (isOpen: boolean) => view.rerender(ui(isOpen)),
  };
}

describe("Modal", () => {
  it("stays closed and empty while open is false", () => {
    renderModal(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Contenu")).not.toBeInTheDocument();
  });

  it("opens as a modal dialog named by its title", () => {
    renderModal(true);
    const dialog = screen.getByRole("dialog", { name: "Nouvel utilisateur" });
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByText("Contenu")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Créer" })).toBeInTheDocument();
  });

  it("has no footer when none is given", () => {
    render(
      <Modal open onClose={jest.fn()} title="Titre">
        <p>Contenu</p>
      </Modal>,
    );
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
  });

  it("calls onClose when the cross is clicked", () => {
    const { onClose } = renderModal(true);
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when the browser closes it (Escape)", () => {
    const { onClose } = renderModal(true);
    act(() => {
      (screen.getByRole("dialog") as HTMLDialogElement).close();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes when the parent sets open to false, without calling onClose", () => {
    const { onClose, setOpen } = renderModal(true);
    setOpen(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("still calls onClose after the parent closed and reopened it", () => {
    const { onClose, setOpen } = renderModal(true);
    setOpen(false);
    setOpen(true);
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ConfirmDialog", () => {
  function renderConfirm() {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(
      <ConfirmDialog
        open
        title="Retirer la référence"
        confirmLabel="Retirer maintenant"
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        <p>La référence sera désactivée.</p>
      </ConfirmDialog>,
    );
    return { onConfirm, onCancel };
  }

  it("explains the action and names the red button after it", () => {
    renderConfirm();
    expect(
      screen.getByText("La référence sera désactivée."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Retirer maintenant" }),
    ).toHaveClass("button--destructive");
  });

  it("confirms", () => {
    const { onConfirm, onCancel } = renderConfirm();
    fireEvent.click(screen.getByRole("button", { name: "Retirer maintenant" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("cancels with the Annuler button and with the cross", () => {
    const { onConfirm, onCancel } = renderConfirm();
    fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
