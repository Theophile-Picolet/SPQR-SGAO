import type { Metadata } from "next";
import ShellDemo from "./ShellDemo";

export const metadata: Metadata = { title: "Gabarit de page | SGAO" };

// The template of the pages once signed in, with a role to choose (simulated until the sign-in of epic G)
export default function ShellDemoPage() {
  return <ShellDemo />;
}
