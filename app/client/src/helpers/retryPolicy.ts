import { isAxiosError } from "axios";

// Appelée après chaque requête échouée : true = réessayer après un délai, false = afficher l'erreur.
// 401 et 403 sont des réponses de l'API, pas des pannes : réessayer n'y changerait rien.
export function retryPolicy(failureCount: number, error: Error): boolean {
  if (isAxiosError(error) && error.response) {
    const status = error.response.status;
    if (status === 401 || status === 403) {
      return false;
    }
  }
  return failureCount < 3;
}
