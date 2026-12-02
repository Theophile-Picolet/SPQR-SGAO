import { execFileSync } from "node:child_process";
import { join } from "node:path";

// The folder of docker-compose.yml (app/), from app/server/tests/helpers
const appDir = join(__dirname, "..", "..", "..");

// Runs a docker compose command on the local containers, like the npm run docker:* scripts do
export function compose(...args: string[]) {
  return execFileSync(
    "docker",
    ["compose", "--env-file", "server/.env", ...args],
    { cwd: appDir, stdio: "pipe" },
  );
}
