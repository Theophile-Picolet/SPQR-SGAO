import Pg from "../config/client";

export type Subject = {
  id: number;
  label: string;
};

class SubjectRepository {
  // Sujets actifs (RG14), triés par libellé, pour les listes déroulantes.
  // COLLATE "fr-x-icu" : ordre alphabétique français ; sans lui, PostgreSQL (image Alpine) compare
  // les octets et classe « Délégation » après « Direction », « É » après « Z »
  async readAllActive(): Promise<Subject[]> {
    const { rows } = await Pg.query<Subject>(
      `SELECT id, label
         FROM subjects
        WHERE is_active = TRUE
        ORDER BY label COLLATE "fr-x-icu"`,
    );
    return rows;
  }
}

export default new SubjectRepository();
