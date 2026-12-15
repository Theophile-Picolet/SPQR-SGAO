import { Bell, Menu, PanelLeft, Search } from "lucide-react";
import "./TopBar.css";

// Barre du haut présente sur chaque page connectée (maquette 02) : menu, recherche, cloche et avatar.
// Squelette statique : la recherche, les notifications et l'utilisateur seront branchés sur l'API plus tard.
export default function TopBar() {
  return (
    <header className="topbar">
      <button type="button" className="topbar__menu" aria-label="Menu">
        <Menu aria-hidden="true" className="topbar__icon-mobile" />
        <PanelLeft aria-hidden="true" className="topbar__icon-desktop" />
      </button>

      <div className="topbar__search">
        <Search aria-hidden="true" />
        <input
          type="search"
          aria-label="Rechercher une référence"
          placeholder="Rechercher une référence..."
        />
      </div>

      <div className="topbar__right">
        <span className="topbar__bell">
          <Bell aria-hidden="true" />
          <span className="topbar__dot" aria-hidden="true" />
        </span>
        <span className="topbar__avatar" aria-hidden="true">
          MP
        </span>
      </div>
    </header>
  );
}
