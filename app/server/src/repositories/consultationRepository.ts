import Pg from "../config/client";

export type Consultation = {
  id: number;
  label: string;
};

class ConsultationRepository {
  // Types de consultation actifs (RG14), triés par libellé, pour les listes déroulantes.
  // COLLATE "fr-x-icu" : ordre alphabétique français ; sans lui, PostgreSQL (image Alpine) compare
  // les octets et classe « Délégation » après « Direction », « É » après « Z »
  async readAllActive(): Promise<Consultation[]> {
    const { rows } = await Pg.query<Consultation>(
      `SELECT id, label
         FROM consultations
        WHERE is_active = TRUE
        ORDER BY label COLLATE "fr-x-icu"`,
    );
    return rows;
  }

  // Type de consultation actif par son identifiant (RG14), null s'il n'existe pas ou est désactivé
  async readActiveById(id: number): Promise<Consultation | null> {
    const { rows } = await Pg.query<Consultation>(
      `SELECT id, label
         FROM consultations
        WHERE id = $1
          AND is_active = TRUE`,
      [id],
    );
    return rows[0] ?? null;
  }
}

export default new ConsultationRepository();
