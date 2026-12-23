// Importe pg pour PostgreSQL

import type { Pool as PgPool, QueryResult, QueryResultRow } from "pg";
import { Pool } from "pg";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
// Crée le pool PostgreSQL à partir des variables d'environnement (partagé par tous les repositories)
const client = new Pool({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  ssl: false,
  // Échoue vite quand la base ne répond pas, pour qu'une requête ou le health check ne reste jamais bloqué
  connectionTimeoutMillis: 7000,
});

// Un client inactif peut échouer (réseau, redémarrage de la base) : on le journalise au lieu d'arrêter le processus
client.on("error", (error: Error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

export default client;

// Types partagés par les repositories : à importer d'ici avec le client.
// Result et Rows acceptent la forme d'une ligne, par exemple Result<TenderRow>
type Pg = PgPool;
type Result<T extends QueryResultRow = QueryResultRow> = QueryResult<T>;
type Rows<T extends QueryResultRow = QueryResultRow> = T[];

export type { Pg, Result, Rows };
