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

// GET avec la session du consultant : ces routes sont réservées aux utilisateurs connectés (RG8)
function get(url: string) {
  return request(baseUrl).get(url).set("Cookie", cookie);
}

describe("GET /api/divisions", () => {
  it("répond 200 avec toutes les divisions triées par libellé", async () => {
    const response = await get("/api/divisions");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    expect(response.body).toHaveLength(8);
    expect(response.body[0]).toEqual({
      id: expect.any(Number),
      label: expect.any(String),
      is_active: expect.any(Boolean),
      created_at: expect.any(String),
      updated_at: expect.any(String),
    });

    const labels: string[] = response.body.map(
      (division: { label: string }) => division.label,
    );
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)));
    expect(labels).toContain("Transition écologique");
  });
});

describe("GET /api/divisions sans session", () => {
  it("répond 401", async () => {
    const response = await request(baseUrl).get("/api/divisions");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Session expirée ou invalide." });
  });
});
