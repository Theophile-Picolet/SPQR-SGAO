import Pg from "../config/client";
import type { Role } from "../types";

// Un compte, sans son hash.
export type UserAccount = {
  id: number;
  firstName: string;
  lastName: string;
  role: Role;
};

// Le hash ne sort jamais de middlewares/auth.ts.
export type UserCredentials = UserAccount & { hashedPassword: string };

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

  // Relu à chaque requête protégée (auth.verify) : un compte désactivé est lu comme absent,
  // et le rôle renvoyé est celui de la base, pas celui du token.
  async readActiveById(id: number): Promise<UserAccount | null> {
    const { rows } = await Pg.query<UserAccount>(
      `SELECT id,
              first_name AS "firstName",
              last_name AS "lastName",
              role
         FROM users
        WHERE id = $1 AND is_active = TRUE`,
      [id],
    );
    return rows[0] ?? null;
  }
}

export default new UserRepository();
