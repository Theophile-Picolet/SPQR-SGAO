import { execFileSync } from "node:child_process";
import { join } from "node:path";

// Le dossier de docker-compose.yml (app/), depuis app/server/tests/helpers
const appDir = join(__dirname, "..", "..", "..");

// Lance une commande docker compose sur les conteneurs locaux, comme le font les scripts npm run docker:*
export function compose(...args: string[]) {
  return execFileSync(
    "docker",
    ["compose", "--env-file", "server/.env", ...args],
    { cwd: appDir, stdio: "pipe" },
  );
}
