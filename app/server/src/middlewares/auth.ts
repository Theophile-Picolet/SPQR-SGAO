import { hashSync, verify } from "@node-rs/argon2";
import type { RouteHandler } from "fastify";
import userRepository from "../repositories/userRepository";
import type { LoginBody } from "./schemas/authSchema";

// Argon2id avec le minimum OWASP : 19 Mio, 2 passes, 1 thread (aussi les valeurs par défaut de la bibliothèque)
const argon2Options = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

// Vérifié quand l'email est inconnu : chaque échec de connexion prend le même temps,
// et le temps de réponse ne révèle pas quels emails ont un compte.
const dummyHash = hashSync("unknown-account", argon2Options);

// POST /api/auth/login, après validateLogin (email déjà en minuscules).
// Email inconnu, compte désactivé et mot de passe faux donnent le même 401 (RG13).
// En cas de succès : payload { id, role } signé dans un token, posé dans le cookie `auth`.
// Le corps renvoie l'utilisateur, jamais le token.
export const login: RouteHandler<{ Body: LoginBody }> = async (req, rep) => {
  const { email, password } = req.body;
  const user = await userRepository.readActiveByEmail(email);
  const valid = await verify(user?.hashedPassword ?? dummyHash, password);
  if (!user || !valid) {
    return rep
      .status(401)
      .send({ message: "Email ou mot de passe incorrect." });
  }

  const payload = { id: user.id, role: user.role };
  const token = await rep.jwtSign(payload);

  return rep
    .setCookie("auth", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 3600,
    })
    .send({
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      role: user.role,
    });
};
