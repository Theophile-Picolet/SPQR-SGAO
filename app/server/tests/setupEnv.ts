import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

// Les tests d'intégration lisent APP_PORT (et les autres variables) dans server/.env.
// Les variables déjà définies (CI) sont gardées. process.loadEnvFile n'atteindrait pas le process.env
// isolé du bac à sable de Jest.
const envFile = join(__dirname, "..", ".env");

if (existsSync(envFile)) {
  for (const [name, value] of Object.entries(
    parseEnv(readFileSync(envFile, "utf8")),
  )) {
    process.env[name] ??= value;
  }
}
