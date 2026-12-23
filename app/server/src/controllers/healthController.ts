import type { RouteHandler } from "fastify";
import { ping } from "../repositories/healthRepository";

// GET /api/health : 200 quand l'API et la base répondent, 503 quand la base ne répond pas.
// La réponse ne contient jamais l'erreur (hôte, port, utilisateur) : le détail reste dans les journaux.
export const check: RouteHandler = async (req, rep) => {
  try {
    await ping();
    return { status: "ok", database: "up" };
  } catch (error) {
    req.log.error(error, "Health check: the database does not answer");
    return rep.status(503).send({ status: "degraded", database: "down" });
  }
};
