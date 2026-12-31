import axios from "axios";

// Instance unique pour tous les appels à l'API : URL de base et cookie de session.
// Les messages d'erreur viennent de l'API : les lire avec error.response.data.message.
export const apiClient = axios.create({
  baseURL: process.env.API_URL,
  withCredentials: true,
});

// Session absente ou expirée (401) sur n'importe quel appel : retour à la page de connexion (/), avec le motif dans l'URL.
// Le rechargement complet de la page vide aussi la mémoire (cache des requêtes, données de l'utilisateur).
// Exception : le 401 de la connexion elle-même (« Email ou mot de passe incorrect. ») s'affiche dans le formulaire.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url === "/api/auth/login";

    if (error.response?.status === 401 && !isLoginRequest) {
      window.location.assign("/?session=expired");
    }

    return Promise.reject(error);
  },
);
