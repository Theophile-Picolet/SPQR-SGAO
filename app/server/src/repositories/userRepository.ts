import Pg from "../config/client";
import type { Role } from "../types";

// Le hash ne sort jamais de middlewares/auth.ts.
export type UserCredentials = {
  id: number;
  firstName: string;
  lastName: string;
  role: Role;
  hashedPassword: string;
};

class UserRepository {
  // L'email est mis en minuscules par le schéma Joi. Un compte désactivé est lu comme absent (RG13).
  async readActiveByEmail(email: string): Promise<UserCredentials | null> {
    const { rows } = await Pg.query<UserCredentials>(
      `SELECT id,
              first_name AS "firstName",
              last_name AS "lastName",
              role,
              hashed_password AS "hashedPassword"
         FROM users
        WHERE email = $1 AND is_active = TRUE`,
      [email],
    );
    return rows[0] ?? null;
  }
}

export default new UserRepository();
