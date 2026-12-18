import type { RouteHandler } from "fastify";
import dR from "../repositories/divisionRepository";

// GET /api/divisions : toutes les divisions, triées par libellé.
// Une erreur levée ici part au filet de sécurité (errorHandler), qui la journalise et répond 500.
export const browse: RouteHandler = async (_req, rep) => {
  const divisions = await dR.readAll();
  return rep.send(divisions);
};
