import { ClipboardList } from "lucide-react";
import Navbar from "@/components/navbar/Navbar";
import TopBar from "@/components/topbar/TopBar";
import "./dashboard.css";

// Tableau de bord provisoire : le squelette existant (menu de gauche, barre du haut) et le contenu de l'ancienne
// page d'accueil, en attendant les cartes du tableau de bord (epic E, front).
export default function DashboardPage() {
  return (
    <div className="dashboard">
      <Navbar />
      <div className="dashboard__main">
        <TopBar />
        <main className="dashboard__content">
          <h1>
            <ClipboardList aria-hidden="true" />
            SGAO
          </h1>
          <p>Suivi des références commerciales.</p>
        </main>
      </div>
    </div>
  );
}
