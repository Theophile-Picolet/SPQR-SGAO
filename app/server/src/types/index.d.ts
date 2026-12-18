// Types de la session (epic G) : le payload signé dans le token et l'utilisateur posé sur la requête.
// @fastify/jwt déclare lui-même request.user : on lui donne ici nos deux types.
import "@fastify/jwt";

export type Role = "consultant" | "manager" | "admin";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { id: number; role: Role };
    user: { id: number; role: Role };
  }
}
