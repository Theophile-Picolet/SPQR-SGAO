"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import Sidebar, { type ShellUser } from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import type { Role } from "@/helpers/navigation";

/*
 * The template of the pages once signed in: the menu on the left (a drawer on mobile), the top bar and the
 * content. The zones are the areas of the grid of layout.css; the page is the children.
 *
 * The role and the user come from the caller: until the sign-in exists (epic G) the pages give a simulated one.
 * `current` is the address of the open page. The drawer closes on Escape, on a click on the dark layer and
 * when a link is followed; it gives the focus back to the menu button.
 */
export default function AppShell({
  userRole,
  user,
  current,
  unreadCount = 0,
  onLogout,
  onSearch,
  children,
}: {
  userRole: Role;
  user: ShellUser;
  current: string;
  unreadCount?: number;
  onLogout: () => void;
  onSearch?: (query: string) => void;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarId = useId();

  // The focus goes into the drawer when it opens, so that the keyboard does not stay behind the dark layer
  useEffect(() => {
    if (drawerOpen) {
      sidebarRef.current?.querySelector<HTMLElement>("a")?.focus();
    }
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && drawerOpen) {
      closeDrawer();
      menuButtonRef.current?.focus();
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only listens to Escape coming up from the drawer
    <div className="page-bg app-shell" onKeyDown={handleKeyDown}>
      <Sidebar
        id={sidebarId}
        ref={sidebarRef}
        userRole={userRole}
        user={user}
        current={current}
        open={drawerOpen}
        onNavigate={closeDrawer}
        onLogout={onLogout}
      />
      <TopBar
        userName={user.name}
        unreadCount={unreadCount}
        sidebarId={sidebarId}
        drawerOpen={drawerOpen}
        menuButtonRef={menuButtonRef}
        onMenuClick={() => setDrawerOpen((open) => !open)}
        onSearch={onSearch}
      />
      {drawerOpen && (
        <div
          aria-hidden="true"
          className="drawer-backdrop"
          onClick={closeDrawer}
        />
      )}
      <main className="app-shell__content">{children}</main>
    </div>
  );
}
