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

describe("GET /api/subjects", () => {
  it("répond 200 avec les sujets actifs, triés dans l'ordre alphabétique français", async () => {
    const response = await get("/api/subjects");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    // 24 sujets actifs dans le jeu de test ; « Passage à l'euro », désactivé, est exclu
    expect(response.body).toHaveLength(24);
    expect(response.body[0]).toEqual({
      id: expect.any(Number),
      label: expect.any(String),
    });

    const labels: string[] = response.body.map(
      (subject: { label: string }) => subject.label,
    );
    expect(labels).toEqual(
      [...labels].sort((a, b) => a.localeCompare(b, "fr")),
    );
    expect(labels).toContain("Équipements culturels et sportifs");
    expect(labels).not.toContain("Passage à l'euro");
  });
});

describe("GET /api/subjects sans session", () => {
  it("répond 401", async () => {
    const response = await request(baseUrl).get("/api/subjects");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Session expirée ou invalide." });
  });
});
