import { Info } from "lucide-react";
import type { ReactNode } from "react";

// Neutral explanation in a form or a modal (what an action will do). Not an alert: for errors, use ErrorBanner.
export default function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <div className="banner banner--info">
      <Info aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
