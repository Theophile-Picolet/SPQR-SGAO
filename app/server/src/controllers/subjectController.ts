import type { RouteHandler } from "fastify";
import sR from "../repositories/subjectRepository";

// GET /api/subjects : les sujets actifs, triés par libellé (RG14).
// Une erreur levée ici part au filet de sécurité (errorHandler), qui la journalise et répond 500.
export const browse: RouteHandler = async (_req, rep) => {
  const subjects = await sR.readAllActive();
  return rep.send(subjects);
};
