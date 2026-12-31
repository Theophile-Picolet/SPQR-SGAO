"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CircleAlert } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type ChangeEvent, type SubmitEvent, useState } from "react";
import { login } from "@/services/authService";
import "./LoginForm.css";

// Message de l'API (« Email ou mot de passe incorrect. », format invalide...) ;
// sans réponse de l'API (serveur arrêté, réseau coupé), un message générique.
function getLoginErrorMessage(error: Error): string {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message;
  }
  return "Connexion impossible pour le moment. Réessayez plus tard.";
}

// Formulaire de l'écran 01 Login : email et mot de passe, envoyés à POST /api/auth/login.
// Succès : le serveur a posé le cookie de session, on va au tableau de bord.
// Échec : un seul message d'erreur, celui de l'API, dans l'encadré de la maquette « Compte désactivé ».
export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [credentials, setCredentials] = useState({ email: "", password: "" });

  // Un seul gestionnaire pour les deux champs : l'attribut name du champ désigne la clé à mettre à jour
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((previous) => ({ ...previous, [name]: value }));
  };

  const loginMutation = useMutation({
    mutationFn: () => login(credentials),
    onSuccess: () => {
      router.push("/dashboard");
    },
  });

  let loginErrorMessage: string | null = null;
  if (loginMutation.isError) {
    loginErrorMessage = getLoginErrorMessage(loginMutation.error);
  } else if (searchParams.get("session") === "expired") {
    loginErrorMessage = "Session expirée ou invalide.";
  }

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="login-form__fields">
        <div className="login-form__field">
          <label htmlFor="login-email">Adresse e-mail</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="prenom.nom@spqr-conseil.fr"
            value={credentials.email}
            onChange={handleChange}
          />
        </div>

        <div className="login-form__field">
          <label htmlFor="login-password">Mot de passe</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={credentials.password}
            onChange={handleChange}
          />
        </div>
      </div>

      {loginErrorMessage && (
        <p className="login-form__error" role="alert">
          <CircleAlert aria-hidden="true" />
          {loginErrorMessage}
        </p>
      )}

      <button
        type="submit"
        className="login-form__submit"
        disabled={loginMutation.isPending}
      >
        Se connecter
      </button>
    </form>
  );
}
