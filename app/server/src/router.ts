import type { FastifyInstance } from "fastify";
import * as divisionController from "./controllers/divisionController";
import { check } from "./controllers/healthController";

/* ************************************************************************* */

// Define the API routes here, with their schema and middlewares, one block per resource (from epic E).
// Example:
//   app.get("/api/references", { preHandler: [auth.verify] }, tenderController.browse);
//   app.post("/api/references", { schema: tenderSchema.create, preHandler: [auth.verify] }, tenderController.add);

async function router(app: FastifyInstance) {
  // Health of the API and of the database (tests, Docker healthcheck, monitoring)
  app.get("/api/health", check);

  // Divisions
  app.get("/api/divisions", divisionController.browse);
}

/* ************************************************************************* */

export default router;
