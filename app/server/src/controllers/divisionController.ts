import type { FastifyReply, FastifyRequest } from "fastify";
import dR from "../repositories/divisionRepository";

// GET /api/divisions: every division, sorted by label.
// An error thrown here goes to the safety net (errorHandler), which logs it and replies 500.
export async function browse(_req: FastifyRequest, rep: FastifyReply) {
  const divisions = await dR.readAll();
  return rep.send(divisions);
}
