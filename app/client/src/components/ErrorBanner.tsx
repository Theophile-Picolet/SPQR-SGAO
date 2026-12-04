import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

// Error of the page or of a form (wrong login, disabled account). role="alert": read when it appears.
export default function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="banner banner-danger">
      <CircleAlert aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
