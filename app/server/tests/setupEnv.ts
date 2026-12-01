import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

// The integration tests read APP_PORT (and the other variables) from server/.env.
// Variables already set (CI) are kept. process.loadEnvFile would not reach the isolated
// process.env of the Jest sandbox.
const envFile = join(__dirname, "..", ".env");

if (existsSync(envFile)) {
  for (const [name, value] of Object.entries(
    parseEnv(readFileSync(envFile, "utf8")),
  )) {
    process.env[name] ??= value;
  }
}
