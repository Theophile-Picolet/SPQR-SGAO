import type { RouteHandler } from "fastify";
import coR from "../repositories/consultationRepository";

// GET /api/consultations : les types de consultation actifs, triés par libellé (RG14).
// Une erreur levée ici part au filet de sécurité (errorHandler), qui la journalise et répond 500.
export const browse: RouteHandler = async (_req, rep) => {
  const consultations = await coR.readAllActive();
  return rep.send(consultations);
};
