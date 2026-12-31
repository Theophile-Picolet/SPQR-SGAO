import { hashSync, verify as verifyPassword } from "@node-rs/argon2";
import type { onRequestAsyncHookHandler, RouteHandler } from "fastify";
import userRepository, {
  type UserAccount,
} from "../repositories/userRepository";
import type { Role } from "../types";
import type { LoginBody } from "./schemas/authSchema";

// Argon2id avec le minimum OWASP : 19 Mio, 2 passes, 1 thread (aussi les valeurs par défaut de la bibliothèque)
const passwordHashOptions = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

// Vérifié quand l'email est inconnu : chaque échec de connexion prend le même temps,
// et le temps de réponse ne révèle pas quels emails ont un compte.
const unknownAccountHash = hashSync("unknown-account", passwordHashOptions);

// Attributs du cookie `auth`, communs à login (pose) et logout (effacement) :
// le navigateur n'efface un cookie que si son chemin et ses attributs correspondent.
const authCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/",
} as const;

const invalidSessionError = { message: "Session expirée ou invalide." };
const forbiddenError = { message: "Accès refusé." };

// L'utilisateur renvoyé au front et posé sur la requête : jamais le hash ni l'email.
function toSessionUser(user: UserAccount) {
  return {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    role: user.role,
  };
}

// POST /api/auth/login, après validateLoginBody (email déjà en minuscules).
// Email inconnu, compte désactivé et mot de passe faux donnent le même 401 (RG13).
// En cas de succès : payload { id, role } signé dans un token, posé dans le cookie `auth`.
// Le corps renvoie l'utilisateur, jamais le token.
export const login: RouteHandler<{ Body: LoginBody }> = async (req, rep) => {
  const { email, password } = req.body;
  const user = await userRepository.readActiveByEmail(email);
  const valid = await verifyPassword(
    user?.hashedPassword ?? unknownAccountHash,
    password,
  );
  if (!user || !valid) {
    return rep
      .status(401)
      .send({ message: "Email ou mot de passe incorrect." });
  }

  const payload = { id: user.id, role: user.role };
  const token = await rep.jwtSign(payload);

  return rep
    .setCookie("auth", token, { ...authCookieOptions, maxAge: 3600 })
    .send(toSessionUser(user));
};

// Hook onRequest des routes protégées, avant la lecture du corps.
// 1. Lit le cookie `auth`, vérifie la signature (APP_SECRET) et l'expiration du token.
// 2. Relit le compte en base : un compte désactivé est refusé, le rôle pris est celui de la base.
// 3. Pose req.user. 401 « Session expirée ou invalide. » à chaque refus.
// Une erreur de la base n'est pas un refus de session : elle part au filet errorHandler (500).
export const verify: onRequestAsyncHookHandler = async (req, rep) => {
  let payload: { id: number; role: Role };
  try {
    payload = await req.jwtVerify();
  } catch {
    return rep.status(401).send(invalidSessionError);
  }

  const user = await userRepository.readActiveById(payload.id);
  if (!user) {
    return rep.status(401).send(invalidSessionError);
  }
  req.user = toSessionUser(user);
};

// GET /api/auth/account, après verify : l'utilisateur connecté (RG1).
export const sendUserData: RouteHandler = async (req, rep) => {
  return rep.send(req.user);
};

// Hook onRequest des routes réservées à certains rôles, à placer APRÈS verify :
//   onRequest: [auth.verify, auth.authorize("admin", "manager")]
// verify a déjà posé req.user (rôle relu en base). 403 si ce rôle n'est pas dans la liste.
export const authorize = (...roles: Role[]): onRequestAsyncHookHandler => {
  return async (req, rep) => {
    if (!roles.includes(req.user.role)) {
      return rep.status(403).send(forbiddenError);
    }
  };
};

// POST /api/auth/logout : efface le cookie (Max-Age=0), avec ou sans session en cours.
export const logout: RouteHandler = async (_req, rep) => {
  return rep
    .clearCookie("auth", authCookieOptions)
    .send({ message: "Déconnexion réussie." });
};
