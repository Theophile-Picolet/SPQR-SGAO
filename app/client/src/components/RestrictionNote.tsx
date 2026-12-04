import { Lock } from "lucide-react";
import type { ReactNode } from "react";

// Says that an action is reserved to a role, without the colour of an alert: it is not an error.
export default function RestrictionNote({ children }: { children: ReactNode }) {
  return (
    <p className="restriction-note">
      <Lock aria-hidden="true" />
      {children}
    </p>
  );
}
