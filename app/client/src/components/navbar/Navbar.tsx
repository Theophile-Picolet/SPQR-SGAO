import {
  Bell,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import "./Navbar.css";

// Menu de gauche présent sur chaque page connectée (maquette 02, desktop) : logo, liens et bloc utilisateur.
// Squelette statique : les liens deviendront des Link quand les pages existeront, l'utilisateur viendra de l'API.
export default function Navbar() {
  return (
    <aside className="navbar">
      <div className="navbar__group">
        <Image
          src="/images/logo-spqr-conseil.png"
          alt="SPQR Conseil"
          width={148}
          height={40}
          className="navbar__logo"
          priority
        />
        <nav aria-label="Navigation principale">
          <ul className="navbar__list">
            <li>
              <span
                className="navbar__item navbar__item--active"
                aria-current="page"
              >
                <LayoutDashboard aria-hidden="true" />
                Tableau de bord
              </span>
            </li>
            <li>
              <span className="navbar__item">
                <FileText aria-hidden="true" />
                Mes références
              </span>
            </li>
            <li>
              <span className="navbar__item">
                <ClipboardList aria-hidden="true" />
                Mes demandes
              </span>
            </li>
            <li>
              <span className="navbar__item">
                <Bell aria-hidden="true" />
                Notifications
              </span>
            </li>
          </ul>
        </nav>
      </div>

      <div className="navbar__user">
        <span className="navbar__avatar" aria-hidden="true">
          MP
        </span>
        <div className="navbar__user-text">
          <p className="navbar__user-name">Marie Petit</p>
          <p className="navbar__user-role">Chargée d'affaires</p>
        </div>
        <button
          type="button"
          className="navbar__logout"
          aria-label="Se déconnecter"
        >
          <LogOut aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
