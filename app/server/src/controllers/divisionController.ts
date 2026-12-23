import type { RouteHandler } from "fastify";
import dR from "../repositories/divisionRepository";

// GET /api/divisions : les divisions actives, triées par libellé (RG14).
// Une erreur levée ici part au filet de sécurité (errorHandler), qui la journalise et répond 500.
export const browse: RouteHandler = async (_req, rep) => {
  const divisions = await dR.readAllActive();
  return rep.send(divisions);
};
