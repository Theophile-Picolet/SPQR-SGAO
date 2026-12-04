import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/designToken.css";
import "@/styles/global.css";
import "@/styles/layout.css";
import "@/styles/form.css";
import "@/styles/display.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "SGAO",
  description: "Suivi des références commerciales",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
