import type { FastifyReply as fRep, FastifyRequest as fReq } from "fastify";
import dR from "../repositories/divisionRepository";

// GET /api/divisions: every division, sorted by label. The reply never carries the error:
// the detail (host, port, user) stays in the logs.
export async function browse(req: fReq, res: fRep) {
  try {
    const divisions = await dR.readAll();
    return res.send(divisions);
  } catch (error) {
    req.log.error(error, "Browse divisions failed");
    return res
      .status(500)
      .send({ message: "Une erreur interne est survenue." });
  }
}
