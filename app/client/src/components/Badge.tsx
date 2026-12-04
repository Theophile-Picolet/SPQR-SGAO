import type { ReactNode } from "react";

// Result of a tender, as a pill: the colours come from the --spqr-status-* tokens (see .pill in designToken.css).
export type TenderResult = "won" | "lost" | "progress" | "hold";

export default function Badge({
  result,
  children,
}: {
  result: TenderResult;
  children: ReactNode;
}) {
  return <span className={`pill pill--${result}`}>{children}</span>;
}
