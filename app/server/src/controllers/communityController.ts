import type { RouteHandler } from "fastify";
import cR from "../repositories/communityRepository";

// GET /api/communities : les collectivités actives, triées par libellé (RG14).
// Une erreur levée ici part au filet de sécurité (errorHandler), qui la journalise et répond 500.
export const browse: RouteHandler = async (_req, rep) => {
  const communities = await cR.readAllActive();
  return rep.send(communities);
};
