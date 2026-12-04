"use client";

import { Ellipsis } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import IconButton from "@/components/IconButton";
import { classNames } from "@/helpers/classNames";

export type ActionMenuItem = {
  label: string;
  icon?: ReactNode;
  // Who can do it, shown on the right ("Admin", "Consultant affecté, Admin"). Not part of the name of the item: it is its description
  roleTag?: string;
  // Red on hover: the action removes or refuses something
  danger?: boolean;
  onSelect: () => void;
};

const ITEM_SELECTOR = '[role="menuitem"]';

// The "⋯" button of a table row or a card, and the menu it opens. `label` names the button for screen readers
// ("Actions pour Marie Dubois"). Arrow keys move in the menu, Escape closes it and gives the focus back.
export default function ActionMenu({
  label,
  items,
}: {
  label: string;
  items: ActionMenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    rootRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus();

    function closeOnOutsideClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [],
    );
    const current = entries.indexOf(document.activeElement as HTMLElement);
    const focusAt = (index: number) => {
      event.preventDefault();
      entries[(index + entries.length) % entries.length]?.focus();
    };

    switch (event.key) {
      case "ArrowDown":
        focusAt(current + 1);
        break;
      case "ArrowUp":
        focusAt(current - 1);
        break;
      case "Home":
        focusAt(0);
        break;
      case "End":
        focusAt(-1);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  return (
    <div ref={rootRef} className="menu">
      <IconButton
        ref={triggerRef}
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Ellipsis aria-hidden="true" />
      </IconButton>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="menu__list surface surface--strong"
          onKeyDown={handleKeyDown}
        >
          {items.map((item, index) => {
            const labelId = `${menuId}-label-${index}`;
            const tagId = `${menuId}-tag-${index}`;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                aria-labelledby={labelId}
                aria-describedby={item.roleTag ? tagId : undefined}
                className={classNames(
                  "menu__item",
                  "hoverable",
                  item.danger && "hoverable--danger",
                )}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
              >
                {item.icon}
                <span id={labelId} className="menu__label">
                  {item.label}
                </span>
                {item.roleTag && (
                  <span id={tagId} className="menu__tag">
                    {item.roleTag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
