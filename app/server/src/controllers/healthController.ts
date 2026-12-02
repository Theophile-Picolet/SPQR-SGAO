import type { FastifyReply, FastifyRequest } from "fastify";
import { ping } from "../repositories/healthRepository";

// GET /api/health: 200 when the API and the database answer, 503 when the database does not.
// The reply never carries the error (host, port, user): the detail stays in the logs.
export async function check(request: FastifyRequest, reply: FastifyReply) {
  try {
    await ping();
    return { status: "ok", database: "up" };
  } catch (error) {
    request.log.error(error, "Health check: the database does not answer");
    return reply.status(503).send({ status: "degraded", database: "down" });
  }
}
