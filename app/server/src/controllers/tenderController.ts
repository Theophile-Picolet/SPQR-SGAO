import type { RouteHandler } from "fastify";
import type {
  TenderCreateBody,
  TenderListQuery,
} from "../middlewares/schemas/tenderSchema";
import tR from "../repositories/tenderRepository";
import * as tenderService from "../services/tenderService";

const limit = 10;

// GET /api/references?page=n&divisionId=... : une page de références actives, filtrées (RG8).
// Les filtres sont déjà validés par tenderSchema.validateTenderFilters ; la page est ramenée à 1 si absente ou invalide.
// total et totalPages comptent les références filtrées.
// Une erreur levée ici part au filet de sécurité (errorHandler), qui la journalise et répond 500.
export const browse: RouteHandler<{ Querystring: TenderListQuery }> = async (
  req,
  rep,
) => {
  const { page, ...filters } = req.query;
  const n = Number(page);
  const currentPage = n > 0 ? n : 1;
  const offset = (currentPage - 1) * limit;
  const [total, data] = await Promise.all([
    tR.countActive(filters),
    tR.readActivePage(filters, limit, offset),
  ]);
  return rep.send({
    data,
    page: currentPage,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
};

// GET /api/references/:id : la référence complète. 404 si elle n'existe pas, est désactivée ou si l'id
// n'est pas un entier (RG11).
export const read: RouteHandler<{ Params: { id: string } }> = async (
  req,
  rep,
) => {
  const id = Number(req.params.id);
  const tender = Number.isInteger(id) ? await tR.readActiveById(id) : null;
  if (!tender) {
    return rep.status(404).send({ message: "Référence introuvable." });
  }
  return rep.send(tender);
};

// GET /api/references/kpi : total des références actives et nombre par résultat (RG11).
export const kpi: RouteHandler = async (_req, rep) => {
  return rep.send(await tR.readKpi());
};

// POST /api/references : crée une référence (RG2), ouverte à tout utilisateur connecté.
// Le corps est déjà au bon format (tenderSchema.validateTenderCreateBody).
// Le service vérifie les règles de gestion ; si elles sont respectées, le contrôleur demande l'INSERT au repository.
export const add: RouteHandler<{ Body: TenderCreateBody }> = async (
  req,
  rep,
) => {
  const checked = await tenderService.checkCreate(req.body);
  if (checked.error) {
    return rep.status(checked.status).send({ message: checked.message });
  }

  // Le créateur est l'utilisateur connecté, posé sur la requête par auth.verify (jamais lu dans le corps)
  const creatorId = req.user.id;
  const id = await tR.create(checked.tender, creatorId);
  return rep.status(201).send({ message: "Référence créée.", id });
};
