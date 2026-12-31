import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import LoginForm from "@/components/loginForm/LoginForm";
import "./login.css";

export const metadata: Metadata = {
  title: "Connexion | SGAO",
};

// Écran 01 Login, première page de l'application (/) : tout est centré sur un seul axe.
// Logo en haut à gauche, sigle S·G·A·O et nom complet, carte de connexion, mention du bas.
// LoginForm lit l'URL (?session=expired) : Next.js demande alors un Suspense autour, pour l'export statique.
export default function LoginPage() {
  return (
    <div className="login">
      {/* Police du sigle, réduite aux seuls caractères affichés (paramètre text) ; React place ce lien dans le <head> */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300&text=SGAO%C2%B7&display=swap"
        precedence="default"
      />

      <Image
        src="/images/logo-spqr-conseil.png"
        alt="Groupe SPQR Conseil"
        width={260}
        height={91}
        className="login__logo"
        priority
      />

      <header className="login__brand">
        {/* Les lecteurs d'écran lisent « SGAO » : les points sont décoratifs */}
        <h1 className="login__acronym">
          S
          <span className="login__acronym-dot" aria-hidden="true">
            ·
          </span>
          G
          <span className="login__acronym-dot" aria-hidden="true">
            ·
          </span>
          A
          <span className="login__acronym-dot" aria-hidden="true">
            ·
          </span>
          O
        </h1>
        <p className="login__name">Système de gestion des appels d'offres</p>
      </header>

      <main className="login__card">
        <div className="login__header">
          <h2 className="login__title">Connexion</h2>
          <p className="login__subtitle">Accédez à votre espace de gestion</p>
        </div>

        <Suspense>
          <LoginForm />
        </Suspense>

        <p className="login__help">
          Besoin d'un compte ? <br className="login__help-break" />
          Contactez votre administrateur
        </p>
      </main>

      <footer className="login__footer">
        SPQR Conseil. Tous droits réservés.
      </footer>
    </div>
  );
}
