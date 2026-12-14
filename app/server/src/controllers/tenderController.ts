import type { FastifyReply, FastifyRequest } from "fastify";
import tR from "../repositories/tenderRepository";

const limit = 10;

// GET /api/references?page=n: one page of active tenders (page 1 if missing or invalid).
// An error thrown here goes to the safety net (errorHandler), which logs it and replies 500.
export async function browse(
  req: FastifyRequest<{ Querystring: { page?: string } }>,
  rep: FastifyReply,
) {
  const n = Number(req.query.page);
  const page = n > 0 ? n : 1;
  const offset = (page - 1) * limit;
  const [total, data] = await Promise.all([
    tR.countActive(),
    tR.readActivePage(limit, offset),
  ]);
  return rep.send({
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}

// GET /api/references/:id: the full tender. 404 when it does not exist, is deactivated or the id
// is not an integer (RG11).
export async function read(
  req: FastifyRequest<{ Params: { id: string } }>,
  rep: FastifyReply,
) {
  const id = Number(req.params.id);
  const tender = Number.isInteger(id) ? await tR.readActiveById(id) : null;
  if (!tender) {
    return rep.status(404).send({ message: "Référence introuvable." });
  }
  return rep.send(tender);
}

// GET /api/references/kpi: total of the active tenders and count by result (RG11).
export async function kpi(_req: FastifyRequest, rep: FastifyReply) {
  return rep.send(await tR.readKpi());
}
