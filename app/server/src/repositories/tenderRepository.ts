import Pg from "../config/client";
import type { TenderCreateBody } from "../middlewares/schemas/tenderSchema";

export type Tender = {
  id: number;
  divisionLabel: string;
  communityLabel: string;
  subjectLabel: string;
  consultationLabel: string;
  consultationDetail: string | null;
  sendDate: string;
  returnDate: string | null;
  result: string;
  amount: string;
};

export type TenderDetail = {
  id: number;
  divisionId: number;
  divisionLabel: string;
  communityId: number;
  communityLabel: string;
  subjectId: number;
  subjectLabel: string;
  consultationId: number;
  consultationLabel: string;
  consultationDetail: string | null;
  sendDate: string;
  returnDate: string | null;
  quotePrice: string;
  result: string;
  pricePosition: string | null;
  techPosition: string | null;
  note: string | null;
  winPrice: string | null;
  winnerName: string | null;
  discount: string | null;
  finalAmount: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TenderKpi = {
  total: number;
  won: number;
  lost: number;
  inProgress: number;
};

// Filtres de la liste, déjà validés par tenderSchema.validateTenderFilters : null quand le filtre est absent
// Référence prête à être enregistrée : le corps vérifié, complété par le service (montant final, RG17)
export type TenderToCreate = TenderCreateBody & { finalAmount: number | null };

export type TenderFilters = {
  divisionId: number | null;
  communityId: number | null;
  year: number | null;
  minAmount: number | null;
  maxAmount: number | null;
  result: string | null;
};

class TenderRepository {
  // Nombre de références actives (RG11) qui correspondent aux filtres.
  // Un filtre null rend sa condition toujours vraie. Les casts ($1::int...) donnent à PostgreSQL
  // le type du paramètre, qu'il ne peut pas deviner quand la valeur est null.
  // L'année est celle de la date d'envoi ; le montant est celui affiché : final, à défaut proposé (RG17).
  async countActive(filters: TenderFilters): Promise<number> {
    const { rows } = await Pg.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
         FROM tenders t
        WHERE t.is_active = TRUE
          AND ($1::int IS NULL OR t.division_id = $1)
          AND ($2::int IS NULL OR t.community_id = $2)
          AND ($3::int IS NULL OR EXTRACT(YEAR FROM t.send_date) = $3)
          AND ($4::numeric IS NULL OR COALESCE(t.final_amount, t.quote_price) >= $4)
          AND ($5::numeric IS NULL OR COALESCE(t.final_amount, t.quote_price) <= $5)
          AND ($6::varchar IS NULL OR t.result = $6)`,
      [
        filters.divisionId,
        filters.communityId,
        filters.year,
        filters.minAmount,
        filters.maxAmount,
        filters.result,
      ],
    );
    return rows[0]?.total ?? 0;
  }

  // Une page de références actives qui correspondent aux filtres, les plus récentes d'abord.
  // Mêmes conditions que countActive, pour que le total corresponde à la liste.
  // Les dates sont converties en texte pour que pg ne les transforme pas en dates JS (décalage de fuseau dans le JSON).
  async readActivePage(
    filters: TenderFilters,
    limit: number,
    offset: number,
  ): Promise<Tender[]> {
    const { rows } = await Pg.query<Tender>(
      `SELECT t.id,
              d.label AS "divisionLabel",
              c.label AS "communityLabel",
              s.label AS "subjectLabel",
              k.label AS "consultationLabel",
              t.consultation_detail AS "consultationDetail",
              t.send_date::text AS "sendDate",
              t.return_date::text AS "returnDate",
              t.result,
              COALESCE(t.final_amount, t.quote_price) AS amount
         FROM tenders t
         LEFT JOIN divisions d ON d.id = t.division_id
         LEFT JOIN communities c ON c.id = t.community_id
         LEFT JOIN subjects s ON s.id = t.subject_id
         LEFT JOIN consultations k ON k.id = t.consultation_id
        WHERE t.is_active = TRUE
          AND ($1::int IS NULL OR t.division_id = $1)
          AND ($2::int IS NULL OR t.community_id = $2)
          AND ($3::int IS NULL OR EXTRACT(YEAR FROM t.send_date) = $3)
          AND ($4::numeric IS NULL OR COALESCE(t.final_amount, t.quote_price) >= $4)
          AND ($5::numeric IS NULL OR COALESCE(t.final_amount, t.quote_price) <= $5)
          AND ($6::varchar IS NULL OR t.result = $6)
        ORDER BY t.created_at DESC, t.id DESC
        LIMIT $7 OFFSET $8`,
      [
        filters.divisionId,
        filters.communityId,
        filters.year,
        filters.minAmount,
        filters.maxAmount,
        filters.result,
        limit,
        offset,
      ],
    );
    return rows;
  }

  // creator_id, updated_by et is_active restent internes. null si absente ou désactivée (RG11)
  async readActiveById(id: number): Promise<TenderDetail | null> {
    const { rows } = await Pg.query<TenderDetail>(
      `SELECT t.id,
              t.division_id AS "divisionId",
              d.label AS "divisionLabel",
              t.community_id AS "communityId",
              c.label AS "communityLabel",
              t.subject_id AS "subjectId",
              s.label AS "subjectLabel",
              t.consultation_id AS "consultationId",
              k.label AS "consultationLabel",
              t.consultation_detail AS "consultationDetail",
              t.send_date::text AS "sendDate",
              t.return_date::text AS "returnDate",
              t.quote_price AS "quotePrice",
              t.result,
              t.price_position AS "pricePosition",
              t.tech_position AS "techPosition",
              t.note,
              t.win_price AS "winPrice",
              t.winner_name AS "winnerName",
              t.discount,
              t.final_amount AS "finalAmount",
              t.created_at AS "createdAt",
              t.updated_at AS "updatedAt"
         FROM tenders t
         LEFT JOIN divisions d ON d.id = t.division_id
         LEFT JOIN communities c ON c.id = t.community_id
         LEFT JOIN subjects s ON s.id = t.subject_id
         LEFT JOIN consultations k ON k.id = t.consultation_id
        WHERE t.id = $1 AND t.is_active = TRUE`,
      [id],
    );
    return rows[0] ?? null;
  }

  // Un agrégat sans GROUP BY renvoie toujours une ligne
  async readKpi(): Promise<TenderKpi> {
    const { rows } = await Pg.query<TenderKpi>(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE result = 'Remportée')::int AS won,
              COUNT(*) FILTER (WHERE result = 'Perdue')::int AS lost,
              COUNT(*) FILTER (WHERE result = 'En cours')::int AS "inProgress"
         FROM tenders
        WHERE is_active = TRUE`,
    );
    return rows[0] as TenderKpi;
  }

  // Enregistre une référence déjà vérifiée par tenderService.checkCreate, et renvoie son identifiant.
  // Le créateur est l'utilisateur connecté (RG2) ; final_amount est calculé par le service (RG17).
  async create(tender: TenderToCreate, creatorId: number): Promise<number> {
    const { rows } = await Pg.query<{ id: number }>(
      `INSERT INTO tenders (
         division_id,
         community_id,
         subject_id,
         consultation_id,
         consultation_detail,
         send_date,
         return_date,
         quote_price,
         result,
         price_position,
         tech_position,
         note,
         win_price,
         winner_name,
         discount,
         final_amount,
         creator_id
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
       RETURNING id`,
      [
        tender.divisionId,
        tender.communityId,
        tender.subjectId,
        tender.consultationId,
        tender.consultationDetail,
        tender.sendDate,
        tender.returnDate,
        tender.quotePrice,
        tender.result,
        tender.pricePosition,
        tender.techPosition,
        tender.note,
        tender.winPrice,
        tender.winnerName,
        tender.discount,
        tender.finalAmount,
        creatorId,
      ],
    );
    // INSERT ... RETURNING renvoie toujours la ligne créée
    return (rows[0] as { id: number }).id;
  }
}

export default new TenderRepository();
