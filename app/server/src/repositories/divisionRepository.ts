import Pg from "../config/client";

export type Division = {
  id: number;
  label: string;
};

class DivisionRepository {
  // Divisions actives (RG14), triées par libellé, pour les listes déroulantes.
  // COLLATE "fr-x-icu" : ordre alphabétique français ; sans lui, PostgreSQL (image Alpine) compare
  // les octets et classe « Délégation » après « Direction », « É » après « Z »
  async readAllActive(): Promise<Division[]> {
    const { rows } = await Pg.query<Division>(
      `SELECT id, label
         FROM divisions
        WHERE is_active = TRUE
        ORDER BY label COLLATE "fr-x-icu"`,
    );
    return rows;
  }
}

export default new DivisionRepository();
