import Fastify from "fastify";
import { check } from "../../src/controllers/healthController";
import { ping } from "../../src/repositories/healthRepository";

jest.mock("../../src/repositories/healthRepository");

const mockedPing = jest.mocked(ping);

function build() {
  const app = Fastify();
  app.get("/api/health", check);
  return app;
}

afterEach(() => {
  jest.resetAllMocks();
});

describe("healthController", () => {
  it("répond 200 quand la base répond", async () => {
    mockedPing.mockResolvedValue();

    const response = await build().inject({
      method: "GET",
      url: "/api/health",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok", database: "up" });
  });

  // Chaque message est celui que le pilote pg donne pour une vraie panne
  it.each([
    ["base arrêtée", "connect ECONNREFUSED 127.0.0.1:5432"],
    [
      "base en cours de redémarrage",
      "terminating connection due to administrator command",
    ],
    ["base trop lente", "timeout exceeded when trying to connect"],
    [
      "authentification refusée",
      "password authentication failed for user sgao",
    ],
  ])("répond 503 sans détail technique : %s", async (_label, message) => {
    mockedPing.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/health",
    });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ status: "degraded", database: "down" });
    expect(response.body).not.toContain(message);
  });
});
