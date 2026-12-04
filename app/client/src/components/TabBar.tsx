import Link from "next/link";
import { classNames } from "@/helpers/classNames";

export type TabItem = { label: string; href: string };

// Tabs that are links to pages (Users, Lists, Tenders of the administration). `current` is the href of the open page.
export default function TabBar({
  label,
  items,
  current,
}: {
  label: string;
  items: TabItem[];
  current: string;
}) {
  return (
    <nav aria-label={label} className="tab-bar">
      {items.map((item) => {
        const isCurrent = item.href === current;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isCurrent ? "page" : undefined}
            className={classNames(
              "tab-bar__item",
              isCurrent && "tab-bar__item--active",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
