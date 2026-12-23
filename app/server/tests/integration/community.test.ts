import request from "supertest";
import { loginCookie } from "../helpers/session";

// Tests sur les vrais conteneurs (npm run docker:up), avec les lignes de database/test-data.sql
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

let cookie = "";
beforeAll(async () => {
  cookie = await loginCookie(baseUrl);
});

// GET avec la session du consultant : ces routes sont réservées aux utilisateurs connectés (RG14)
function get(url: string) {
  return request(baseUrl).get(url).set("Cookie", cookie);
}

describe("GET /api/communities", () => {
  it("répond 200 avec les collectivités actives, triées dans l'ordre alphabétique français", async () => {
    const response = await get("/api/communities");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    // 22 collectivités actives dans le jeu de test ; « Commune de Valdorine », désactivée, est exclue
    expect(response.body).toHaveLength(22);
    expect(response.body[0]).toEqual({
      id: expect.any(Number),
      label: expect.any(String),
    });

    const labels: string[] = response.body.map(
      (community: { label: string }) => community.label,
    );
    expect(labels).toEqual(
      [...labels].sort((a, b) => a.localeCompare(b, "fr")),
    );
    expect(labels).toContain("Commune de Brumelin");
    expect(labels).not.toContain("Commune de Valdorine");
  });
});

describe("GET /api/communities sans session", () => {
  it("répond 401", async () => {
    const response = await request(baseUrl).get("/api/communities");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Session expirée ou invalide." });
  });
});
