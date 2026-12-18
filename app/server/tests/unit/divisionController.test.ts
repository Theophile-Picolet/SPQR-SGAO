import Fastify from "fastify";
import { browse } from "../../src/controllers/divisionController";
import errorHandler from "../../src/middlewares/errorHandler";
import divisionRepository from "../../src/repositories/divisionRepository";

jest.mock("../../src/repositories/divisionRepository");

const mockedReadAll = jest.mocked(divisionRepository.readAll);

function build() {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.get("/api/divisions", browse);
  return app;
}

afterEach(() => {
  jest.resetAllMocks();
});

describe("divisionController.browse", () => {
  it("répond 200 avec toutes les divisions, actives ou non", async () => {
    const divisions = [
      {
        id: 1,
        label: "Culture",
        is_active: true,
        created_at: new Date("2026-01-01T10:00:00Z"),
        updated_at: new Date("2026-01-02T10:00:00Z"),
      },
      {
        id: 2,
        label: "Finances",
        is_active: false,
        created_at: new Date("2026-01-01T10:00:00Z"),
        updated_at: new Date("2026-01-03T10:00:00Z"),
      },
    ];
    mockedReadAll.mockResolvedValue(divisions);

    const response = await build().inject({
      method: "GET",
      url: "/api/divisions",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(JSON.parse(JSON.stringify(divisions)));
  });

  it("répond 200 avec une liste vide quand il n'y a aucune division", async () => {
    mockedReadAll.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/divisions",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it.each([
    ["base arrêtée", "connect ECONNREFUSED 127.0.0.1:5432"],
    ["relation absente", 'relation "divisions" does not exist'],
    [
      "authentification refusée",
      "password authentication failed for user sgao",
    ],
  ])("répond 500 sans détail technique : %s", async (_label, message) => {
    mockedReadAll.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/divisions",
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({
      statusCode: 500,
      error: "Internal Server Error",
      message: "Une erreur interne est survenue.",
    });
    expect(response.body).not.toContain(message);
  });
});
