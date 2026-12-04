import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

// Error message of a field. role="alert" makes screen readers read it when it appears;
// the control points to it with aria-describedby (see Field).
export default function FieldError({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p id={id} role="alert" className="field__error">
      <CircleAlert aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
