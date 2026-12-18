import type { FastifyInstance } from "fastify";
import * as divisionController from "./controllers/divisionController";
import { check } from "./controllers/healthController";
import * as tenderController from "./controllers/tenderController";
import * as auth from "./middlewares/auth";
import * as authSchema from "./middlewares/schemas/authSchema";

/* ************************************************************************* */

// Déclarer ici les routes de l'API, avec leurs middlewares, un bloc par ressource (depuis l'epic E).
// Exemple :
//   app.post("/api/references", { onRequest: [auth.verify], preValidation: tenderSchema.validateCreate }, tenderController.add);
// onRequest (session, rôle) passe avant preValidation (corps) : une requête sans session reçoit 401, pas 400.

async function router(app: FastifyInstance) {
  // Santé de l'API et de la base (tests, healthcheck Docker, supervision)
  app.get("/api/health", check);

  // Authentification
  app.post<{ Body: authSchema.LoginBody }>(
    "/api/auth/login",
    { preValidation: authSchema.validateLogin },
    auth.login,
  );
  app.get("/api/auth/account", { onRequest: auth.verify }, auth.sendUserData);
  app.post("/api/auth/logout", auth.logout);

  // Divisions
  app.get("/api/divisions", divisionController.browse);

  // Tenders (les « références » des utilisateurs)
  app.get("/api/references/kpi", tenderController.kpi);
  app.get("/api/references", tenderController.browse);
  app.get("/api/references/:id", tenderController.read);
}

/* ************************************************************************* */

export default router;
