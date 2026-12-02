import request from "supertest";
import { compose } from "../helpers/compose";

// Tests on the real containers (npm run docker:up): the API is called over HTTP, like a browser would.
// TEST_API_URL points to another address. 127.0.0.1 and not localhost: Docker publishes the port on IPv4 only.
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

// Waits until /api/health answers with the expected status (the pool reconnects after a restart)
async function waitForHealth(status: number, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  let last = 0;

  while (Date.now() < deadline) {
    try {
      last = (await request(baseUrl).get("/api/health")).status;
    } catch {
      last = 0;
    }
    if (last === status) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error(`/api/health still answers ${last}, expected ${status}`);
}

describe("GET /api/health", () => {
  it("répond 200 quand le serveur et la base répondent", async () => {
    const response = await request(baseUrl).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "up" });
  });

  it("répond 404 au format Fastify sur une route inconnue", async () => {
    const response = await request(baseUrl).get("/api/inconnue");

    expect(response.status).toBe(404);
    expect(response.body.statusCode).toBe(404);
  });
});

describe("base de données arrêtée (docker compose stop db)", () => {
  // The database is always started again, even when a test fails
  afterAll(async () => {
    compose("start", "db");
    await waitForHealth(200);
  }, 90_000);

  it("répond 503 sans détail technique", async () => {
    compose("stop", "db");

    const response = await request(baseUrl).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: "degraded", database: "down" });
    expect(response.text).not.toMatch(
      /ECONN|ENOTFOUND|EAI_AGAIN|password|5432/i,
    );
  });

  it("répond de nouveau 200 une fois la base redémarrée", async () => {
    compose("start", "db");

    await waitForHealth(200);

    const response = await request(baseUrl).get("/api/health");
    expect(response.body).toEqual({ status: "ok", database: "up" });
  }, 90_000);
});
