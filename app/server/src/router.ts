import type { FastifyInstance } from "fastify";
import * as communityController from "./controllers/communityController";
import * as consultationController from "./controllers/consultationController";
import * as divisionController from "./controllers/divisionController";
import { check } from "./controllers/healthController";
import * as subjectController from "./controllers/subjectController";
import * as tenderController from "./controllers/tenderController";
import * as auth from "./middlewares/auth";
import * as authSchema from "./middlewares/schemas/authSchema";
import * as tenderSchema from "./middlewares/schemas/tenderSchema";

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
    { preValidation: authSchema.validateLoginBody },
    auth.login,
  );
  app.get("/api/auth/account", { onRequest: auth.verify }, auth.sendUserData);
  app.post("/api/auth/logout", auth.logout);

  // Nomenclatures actives (RG14), pour les listes déroulantes de tout utilisateur connecté
  app.get(
    "/api/divisions",
    { onRequest: auth.verify },
    divisionController.browse,
  );
  app.get(
    "/api/subjects",
    { onRequest: auth.verify },
    subjectController.browse,
  );
  app.get(
    "/api/communities",
    { onRequest: auth.verify },
    communityController.browse,
  );
  app.get(
    "/api/consultations",
    { onRequest: auth.verify },
    consultationController.browse,
  );

  // Tenders (les « références » des utilisateurs), lues (RG8) et créées (RG2) par tout utilisateur connecté
  app.get(
    "/api/references/kpi",
    { onRequest: auth.verify },
    tenderController.kpi,
  );
  app.post<{ Body: tenderSchema.TenderCreateBody }>(
    "/api/references",
    {
      onRequest: auth.verify,
      preValidation: tenderSchema.validateTenderCreateBody,
    },
    tenderController.add,
  );
  app.get<{ Querystring: tenderSchema.TenderListQuery }>(
    "/api/references",
    {
      onRequest: auth.verify,
      preValidation: tenderSchema.validateTenderFilters,
    },
    tenderController.browse,
  );
  app.get<{ Params: { id: string } }>(
    "/api/references/:id",
    { onRequest: auth.verify },
    tenderController.read,
  );
}

/* ************************************************************************* */

export default router;
