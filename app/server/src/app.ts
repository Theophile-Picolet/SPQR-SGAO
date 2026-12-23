// Charge Fastify pour créer l'application web
import Fastify from "fastify";

// Logger intégré (Pino) et taille maximale du corps des requêtes
const app = Fastify({ logger: true, bodyLimit: 100 * 1024 });

/* ************************************************************************* */

// Lit les cookies des requêtes (le JWT est stocké dans un cookie HttpOnly)
import cookie from "@fastify/cookie";

app.register(cookie);

/* ************************************************************************* */

import jwt from "@fastify/jwt";

// Signe et vérifie les JWT avec APP_SECRET (vérifié au démarrage par checkEnv), valables 1 heure.
// Le token est lu dans le cookie `auth`, et seulement là (onlyCookie : l'en-tête Authorization est ignoré).
app.register(jwt, {
  secret: process.env.APP_SECRET as string,
  cookie: { cookieName: "auth", signed: false },
  sign: { expiresIn: "1h" },
  verify: { onlyCookie: true },
});

/* ************************************************************************* */

import cors from "@fastify/cors";

// Origines autorisées à appeler l'API (liste séparée par des virgules, vérifiée au démarrage par checkEnv).
// Si la variable manque, aucune origine n'est autorisée.
const allowedOrigins = process.env.ALLOWED_ORIGINS;

app.register(cors, {
  origin: allowedOrigins
    ? allowedOrigins.split(",").map((origin) => origin.trim())
    : [],
  credentials: true,
});

/* ************************************************************************* */

// Enregistre les routes de l'API
import router from "./router";

app.register(router);

/* ************************************************************************* */

// Les routes inconnues et la plupart des erreurs sont gérées par Fastify (gestionnaire d'erreurs natif).
// Seules les erreurs serveur (5xx) passent par notre filet de sécurité, sauf en développement
// où l'erreur brute aide au débogage. Les tests, la préproduction et la production utilisent le filet.
import errorHandler from "./middlewares/errorHandler";

if (process.env.NODE_ENV !== "development") {
  app.setErrorHandler(errorHandler);
}

export default app;
