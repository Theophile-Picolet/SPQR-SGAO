import Pg from "../config/client";

export type Tender = {
  id: number;
  divisionLabel: string | null;
  communityLabel: string | null;
  subjectLabel: string | null;
  consultationLabel: string;
  consultationDetail: string | null;
  sendDate: string;
  returnDate: string | null;
  result: string | null;
  amount: number | null;
};

class TenderRepository {
  async countActive(): Promise<number> {
    const { rows } = await Pg.query<{ total: number }>(
      "SELECT COUNT(*)::int AS total FROM tenders WHERE is_active = TRUE",
    );
    return rows[0]?.total ?? 0;
  }

  // Dates are cast to text (no timezone shift in JSON), the amount to float (pg returns DECIMAL as a string)
  async readActivePage(limit: number, offset: number): Promise<Tender[]> {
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
              COALESCE(t.final_amount, t.quote_price)::float AS amount
         FROM tenders t
         LEFT JOIN divisions d ON d.id = t.division_id
         LEFT JOIN communities c ON c.id = t.community_id
         LEFT JOIN subjects s ON s.id = t.subject_id
         LEFT JOIN consultations k ON k.id = t.consultation_id
        WHERE t.is_active = TRUE
        ORDER BY t.created_at DESC, t.id DESC
        LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return rows;
  }
}

export default new TenderRepository();
