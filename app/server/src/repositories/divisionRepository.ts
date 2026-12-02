import Pg from "../config/client";

export interface Division {
  id: number;
  label: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

class DivisionRepository {
  async readAll(): Promise<Division[]> {
    const { rows } = await Pg.query<Division>(
      "SELECT * FROM divisions ORDER BY label",
    );
    return rows;
  }
}

export default new DivisionRepository();
