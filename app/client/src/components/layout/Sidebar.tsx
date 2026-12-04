"use client";

import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode, Ref } from "react";
import Avatar from "@/components/Avatar";
import IconButton from "@/components/IconButton";
import { classNames } from "@/helpers/classNames";
import { getNavigation, isCurrentPath, type Role } from "@/helpers/navigation";

export type ShellUser = {
  name: string;
  // Job title shown under the name ("Chargée d'affaires")
  jobTitle: string;
};

// The menu of the application: on desktop a column on the left, on mobile a drawer opened from the top bar.
// What it lists depends on the role. `current` is the address of the open page.
export default function Sidebar({
  id,
  ref,
  userRole,
  user,
  current,
  open,
  onNavigate,
  onLogout,
}: {
  id: string;
  ref?: Ref<HTMLElement>;
  userRole: Role;
  user: ShellUser;
  current: string;
  // Mobile only: the drawer is shown. On desktop the column is always there.
  open: boolean;
  // A link was followed: the drawer must close, since the shell stays in place between pages
  onNavigate: () => void;
  onLogout: () => void;
}) {
  const item = (href: string, children: ReactNode, sub = false) => (
    <NavItem
      href={href}
      active={isCurrentPath(current, href)}
      sub={sub}
      onClick={onNavigate}
    >
      {children}
    </NavItem>
  );

  return (
    <aside
      id={id}
      ref={ref}
      data-open={open}
      className="app-shell__sidebar surface surface--medium"
    >
      <div className="sidebar__main">
        <Image
          src="/images/logo-spqr-conseil.png"
          alt="SPQR Conseil"
          width={160}
          height={56}
          className="sidebar__logo"
          priority
        />
        <nav aria-label="Navigation principale">
          <ul className="sidebar__list">
            {getNavigation(userRole).map((entry) =>
              entry.kind === "link" ? (
                <li key={entry.href}>
                  {item(
                    entry.href,
                    <>
                      <entry.icon aria-hidden="true" />
                      {entry.label}
                    </>,
                  )}
                </li>
              ) : (
                <li key={entry.label}>
                  <p className="sidebar__group-title">
                    <entry.icon aria-hidden="true" />
                    {entry.label}
                  </p>
                  <ul className="sidebar__list">
                    {entry.links.map((sub) => (
                      <li key={sub.href}>{item(sub.href, sub.label, true)}</li>
                    ))}
                  </ul>
                </li>
              ),
            )}
          </ul>
        </nav>
      </div>

      <div className="sidebar__user">
        <Avatar name={user.name} />
        <div className="sidebar__user-text">
          <p className="sidebar__user-name">{user.name}</p>
          <p className="sidebar__user-role">{user.jobTitle}</p>
        </div>
        <IconButton label="Se déconnecter" onClick={onLogout}>
          <LogOut aria-hidden="true" />
        </IconButton>
      </div>
    </aside>
  );
}

function NavItem({
  href,
  active,
  sub,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  // A link under a heading: indented, without icon
  sub: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={classNames(
        "nav-item",
        "hoverable",
        sub && "nav-item--sub",
        active && "nav-item--active",
      )}
    >
      {children}
    </Link>
  );
}
