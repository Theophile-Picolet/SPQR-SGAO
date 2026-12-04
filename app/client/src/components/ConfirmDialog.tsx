"use client";

import type { ReactNode } from "react";
import Button from "@/components/Button";
import Modal from "@/components/Modal";

// Confirmation of an action that removes or refuses something (remove a reference, deactivate an account,
// reject a request). The red button says what it does ("Retirer la référence"), never just "Confirmer".
// As for Modal, the parent owns `open`: onCancel (button, cross, Escape) and onConfirm must both close it.
export default function ConfirmDialog({
  open,
  title,
  confirmLabel,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  // The explanation: what will happen, and whether it can be undone
  children: ReactNode;
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="ghost" size="large" onClick={onCancel}>
            Annuler
          </Button>
          <Button variant="destructive" size="large" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}
