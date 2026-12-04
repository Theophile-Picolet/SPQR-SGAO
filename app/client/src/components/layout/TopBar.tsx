"use client";

import { Bell, Menu, Search } from "lucide-react";
import Link from "next/link";
import type { FormEvent, RefObject } from "react";
import Avatar from "@/components/Avatar";
import IconButton from "@/components/IconButton";
import { NOTIFICATIONS } from "@/helpers/navigation";

// The bar over the content: the button of the drawer (mobile only), the search, the notifications and the user.
export default function TopBar({
  userName,
  unreadCount,
  sidebarId,
  drawerOpen,
  menuButtonRef,
  onMenuClick,
  onSearch,
}: {
  userName: string;
  // A red dot shows on the bell when there is something to read
  unreadCount: number;
  // The drawer that the menu button opens, for aria-controls
  sidebarId: string;
  drawerOpen: boolean;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  onMenuClick: () => void;
  onSearch?: (query: string) => void;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("query");
    onSearch?.(typeof query === "string" ? query.trim() : "");
  }

  return (
    <header className="app-shell__topbar surface surface--light surface--shadow-light">
      <IconButton
        ref={menuButtonRef}
        label="Ouvrir le menu"
        className="topbar__menu-button"
        aria-controls={sidebarId}
        aria-expanded={drawerOpen}
        onClick={onMenuClick}
      >
        <Menu aria-hidden="true" />
      </IconButton>

      <search className="topbar__search-slot">
        <form className="topbar__search" onSubmit={handleSubmit}>
          <Search aria-hidden="true" />
          <input
            type="search"
            name="query"
            aria-label="Rechercher une référence"
            placeholder="Rechercher une référence..."
          />
        </form>
      </search>

      <div className="topbar__actions">
        <Link
          href={NOTIFICATIONS.href}
          className="topbar__bell"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} non lue${unreadCount > 1 ? "s" : ""}`
              : "Notifications"
          }
        >
          <Bell aria-hidden="true" />
          {unreadCount > 0 && (
            <span aria-hidden="true" className="topbar__dot" />
          )}
        </Link>
        <Avatar name={userName} />
      </div>
    </header>
  );
}
