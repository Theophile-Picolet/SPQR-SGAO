import { expect, test } from "@playwright/test";
import { consultant } from "./helpers/accounts";

// Écran de connexion (/) avec la vraie API et la base de test.
// Next.js ajoute sa propre zone role="alert" (annonce des changements de page) : l'encadré d'erreur
// est donc retrouvé par son texte, parmi les éléments role="alert".
test.describe("Écran de connexion", () => {
  test("le consultant se connecte et arrive sur le tableau de bord", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByLabel("Adresse e-mail").fill(consultant.email);
    await page.getByLabel("Mot de passe").fill(consultant.password);
    await page.getByRole("button", { name: "Se connecter" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("un mauvais mot de passe affiche le message de l'API", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByLabel("Adresse e-mail").fill(consultant.email);
    await page.getByLabel("Mot de passe").fill("mauvais-mot-de-passe");
    await page.getByRole("button", { name: "Se connecter" }).click();

    const errorBox = page
      .getByRole("alert")
      .filter({ hasText: "Email ou mot de passe incorrect." });
    await expect(errorBox).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("après une session expirée, le motif est affiché", async ({ page }) => {
    await page.goto("/?session=expired");

    const errorBox = page
      .getByRole("alert")
      .filter({ hasText: "Session expirée ou invalide." });
    await expect(errorBox).toBeVisible();
  });
});
