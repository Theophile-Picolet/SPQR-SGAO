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

describe("GET /api/consultations", () => {
  it("répond 200 avec les types de consultation actifs, triés dans l'ordre alphabétique français", async () => {
    const response = await get("/api/consultations");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    // 3 types de consultation actifs dans le jeu de test ; « Courrier », désactivé, est exclu
    expect(response.body).toHaveLength(3);
    expect(response.body[0]).toEqual({
      id: expect.any(Number),
      label: expect.any(String),
    });

    const labels: string[] = response.body.map(
      (consultation: { label: string }) => consultation.label,
    );
    expect(labels).toEqual(
      [...labels].sort((a, b) => a.localeCompare(b, "fr")),
    );
    expect(labels).toContain("Doubletrade");
    expect(labels).not.toContain("Courrier");
  });
});

describe("GET /api/consultations sans session", () => {
  it("répond 401", async () => {
    const response = await request(baseUrl).get("/api/consultations");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Session expirée ou invalide." });
  });
});
