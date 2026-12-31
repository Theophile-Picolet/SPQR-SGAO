import type { SessionUser } from "@/models/user";
import { apiClient } from "@/services/apiClient";

// Identifiants saisis dans le formulaire de connexion, envoyés tels quels à l'API
type Credentials = {
  email: string;
  password: string;
};

// POST /api/auth/login : le serveur pose le cookie de session et renvoie l'utilisateur connecté.
// En cas d'échec, axios lève une erreur : le message à afficher est dans error.response.data.message.
export async function login(credentials: Credentials): Promise<SessionUser> {
  const response = await apiClient.post<SessionUser>(
    "/api/auth/login",
    credentials,
  );
  return response.data;
}
