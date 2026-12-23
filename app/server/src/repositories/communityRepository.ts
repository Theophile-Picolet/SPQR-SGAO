import Pg from "../config/client";

export type Community = {
  id: number;
  label: string;
};

class CommunityRepository {
  // Collectivités actives (RG14), triées par libellé, pour les listes déroulantes.
  // COLLATE "fr-x-icu" : ordre alphabétique français ; sans lui, PostgreSQL (image Alpine) compare
  // les octets et classe « Délégation » après « Direction », « É » après « Z »
  async readAllActive(): Promise<Community[]> {
    const { rows } = await Pg.query<Community>(
      `SELECT id, label
         FROM communities
        WHERE is_active = TRUE
        ORDER BY label COLLATE "fr-x-icu"`,
    );
    return rows;
  }
}

export default new CommunityRepository();
