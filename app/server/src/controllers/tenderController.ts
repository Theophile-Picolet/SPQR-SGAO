import type { FastifyReply as fRp, FastifyRequest as fRq } from "fastify";
import tR from "../repositories/tenderRepository";

const limit = 10;

// GET /api/references?page=n: one page of active tenders (page 1 if missing or invalid).
// The reply never carries the error: the detail (host, port, user) stays in the logs.
export async function browse(
  req: fRq<{ Querystring: { page?: string } }>,
  res: fRp,
) {
  try {
    const n = Number(req.query.page);
    const page = n > 0 ? n : 1;
    const offset = (page - 1) * limit;
    const [total, data] = await Promise.all([
      tR.countActive(),
      tR.readActivePage(limit, offset),
    ]);
    return res.send({
      data,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    req.log.error(error, "Browse tenders failed");
    return res
      .status(500)
      .send({ message: "Une erreur interne est survenue." });
  }
}

// GET /api/references/:id: the full tender. 404 when it does not exist, is deactivated or the id
// is not an integer (RG11).
export async function read(req: fRq<{ Params: { id: string } }>, res: fRp) {
  try {
    const id = Number(req.params.id);
    const tender = Number.isInteger(id) ? await tR.readActiveById(id) : null;
    if (!tender) {
      return res.status(404).send({ message: "Référence introuvable." });
    }
    return res.send(tender);
  } catch (error) {
    req.log.error(error, "Read tender failed");
    return res
      .status(500)
      .send({ message: "Une erreur interne est survenue." });
  }
}

// GET /api/references/kpi: total of the active tenders and count by result (RG11).
export async function kpi(req: fRq, res: fRp) {
  try {
    return res.send(await tR.readKpi());
  } catch (error) {
    req.log.error(error, "Read kpi failed");
    return res
      .status(500)
      .send({ message: "Une erreur interne est survenue." });
  }
}
