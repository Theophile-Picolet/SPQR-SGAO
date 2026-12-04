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
import { createPortal } from "react-dom";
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
const GAP = 4;

// Where the list is drawn, in the viewport, and the element it is attached to
type Anchor = {
  top: number;
  // The list is attached by one of its sides, the one the button is on
  left?: number;
  right?: number;
  maxHeight: number;
  container: HTMLElement;
};

// The "⋯" button of a table row or a card, and the menu it opens. `label` names the button for screen readers
// ("Actions pour Marie Dubois"). Arrow keys move in the menu, Escape closes it and gives the focus back.
//
// The list is not drawn inside the component but at the end of the page (or of the open modal that holds the
// menu), placed under the button with position: fixed. Inside a glass surface it would be clipped by the
// stacking context of the surface and its blur could not see the content under it. It closes on scroll and resize,
// since it would no longer be under its button.
export default function ActionMenu({
  label,
  items,
  align = "end",
}: {
  label: string;
  items: ActionMenuItem[];
  // "end": the list ends under the right edge of the button (button on the right of the screen, like in a
  // table). "start": it starts under the left edge (button on the left).
  align?: "start" | "end";
}) {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const open = anchor !== null;

  function openMenu() {
    const trigger = triggerRef.current;
    if (!trigger) {
      return;
    }
    const rect = trigger.getBoundingClientRect();
    setAnchor({
      top: rect.bottom + GAP,
      ...(align === "start"
        ? { left: rect.left }
        : { right: window.innerWidth - rect.right }),
      maxHeight: window.innerHeight - rect.bottom - GAP * 2,
      container: trigger.closest("dialog") ?? document.body,
    });
  }

  useEffect(() => {
    if (!open) {
      return;
    }
    listRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus();

    function closeOnOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !listRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setAnchor(null);
      }
    }
    // The list scrolls by itself when it is taller than the screen: that is not a reason to close it
    function closeOnScroll(event: Event) {
      if (!listRef.current?.contains(event.target as Node)) {
        setAnchor(null);
      }
    }
    const close = () => setAnchor(null);
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const entries = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [],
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
        setAnchor(null);
        triggerRef.current?.focus();
        break;
      case "Tab":
        setAnchor(null);
        break;
    }
  }

  return (
    <div className="menu">
      <IconButton
        ref={triggerRef}
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? setAnchor(null) : openMenu())}
      >
        <Ellipsis aria-hidden="true" />
      </IconButton>
      {anchor &&
        createPortal(
          <div
            ref={listRef}
            role="menu"
            aria-label={label}
            className="menu__list surface surface--strong"
            style={{
              top: anchor.top,
              left: anchor.left,
              right: anchor.right,
              maxHeight: anchor.maxHeight,
            }}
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
                    setAnchor(null);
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
          </div>,
          anchor.container,
        )}
    </div>
  );
}
