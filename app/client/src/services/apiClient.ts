import axios from "axios";

// Instance unique pour tous les appels à l'API : URL de base et cookie de session.
// Les messages d'erreur viennent de l'API : les lire avec error.response.data.message.
export const apiClient = axios.create({
  baseURL: process.env.API_URL,
  withCredentials: true,
});
