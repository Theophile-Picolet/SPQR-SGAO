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

  // Division active par son identifiant (RG14), null si elle n'existe pas ou est désactivée
  async readActiveById(id: number): Promise<Division | null> {
    const { rows } = await Pg.query<Division>(
      `SELECT id, label
         FROM divisions
        WHERE id = $1
          AND is_active = TRUE`,
      [id],
    );
    return rows[0] ?? null;
  }
}

export default new DivisionRepository();
