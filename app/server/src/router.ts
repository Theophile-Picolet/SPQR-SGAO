import type { FastifyInstance } from "fastify";
import * as divisionController from "./controllers/divisionController";
import { check } from "./controllers/healthController";
import * as tenderController from "./controllers/tenderController";

/* ************************************************************************* */

// Define the API routes here, with their schema and middlewares, one block per resource (from epic E).
// Example:
//   app.post("/api/references", { schema: tenderSchema.create, preHandler: [auth.verify] }, tenderController.add);

async function router(app: FastifyInstance) {
  // Health of the API and of the database (tests, Docker healthcheck, monitoring)
  app.get("/api/health", check);

  // Divisions
  app.get("/api/divisions", divisionController.browse);

  // Tenders (the "references" of the users)
  app.get("/api/references/kpi", tenderController.kpi);
  app.get("/api/references", tenderController.browse);
  app.get("/api/references/:id", tenderController.read);
}

/* ************************************************************************* */

export default router;
