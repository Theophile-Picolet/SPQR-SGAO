"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";
import IconButton from "@/components/IconButton";

/*
 * A window over the page, built on the native <dialog>: opened with showModal(), the browser puts it
 * above the page, keeps the focus inside, makes the rest of the page inert and closes it on Escape.
 *
 * The parent owns the state: `open` shows it, and `onClose` is called when the user closes it (cross, Escape).
 * onClose must set `open` to false. It is not called when the parent closes the modal itself.
 * The content is only mounted while the modal is open, so a form starts empty each time.
 */
export default function Modal({
  open,
  onClose,
  title,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  // Buttons of the footer, on the right
  footer?: ReactNode;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closedByParent = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      // The "close" event of this call is not the user's: onClose must not hear it
      closedByParent.current = true;
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    if (closedByParent.current) {
      closedByParent.current = false;
      return;
    }
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal surface surface--strong"
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      {open && (
        <>
          <header className="modal__header">
            <h2 id={titleId} className="modal__title">
              {title}
            </h2>
            <IconButton
              label="Fermer"
              onClick={() => dialogRef.current?.close()}
            >
              <X aria-hidden="true" />
            </IconButton>
          </header>
          <div className="modal__body">{children}</div>
          {footer && <footer className="modal__footer">{footer}</footer>}
        </>
      )}
    </dialog>
  );
}
