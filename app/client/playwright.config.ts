import { defineConfig, devices } from "@playwright/test";

// Tests de bout en bout (tests/e2e) dans un vrai navigateur, sur l'application lancée par docker compose
// (npm run docker:up, depuis app/) : Playwright ne démarre aucun serveur lui-même.
// Desktop seulement : SGAO est un outil de bureau.
export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://localhost:3000",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
