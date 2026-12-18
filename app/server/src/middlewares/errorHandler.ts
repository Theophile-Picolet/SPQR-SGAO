import { STATUS_CODES } from "node:http";
import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";

// Filet de sécurité des erreurs serveur (5xx) : le client ne reçoit jamais le message brut d'une
// erreur inattendue (hôte de la base, nom de contrainte, détail du code), seulement un message générique.
// Le détail reste dans les journaux. Les autres erreurs (validation, 404...) gardent le format natif de Fastify.
const errorHandler = (
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const status = error.statusCode ?? 500;

  if (status >= 500) {
    request.log.error(error);
    reply.status(status).send({
      statusCode: status,
      error: STATUS_CODES[status] ?? "Internal Server Error",
      message: "Une erreur interne est survenue.",
    });
    return;
  }

  reply.send(error);
};

export default errorHandler;
