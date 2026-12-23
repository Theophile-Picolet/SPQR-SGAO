import Fastify from "fastify";
import { browse } from "../../src/controllers/divisionController";
import errorHandler from "../../src/middlewares/errorHandler";
import divisionRepository from "../../src/repositories/divisionRepository";

jest.mock("../../src/repositories/divisionRepository");

const mockedReadAllActive = jest.mocked(divisionRepository.readAllActive);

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
  it("répond 200 avec les divisions actives renvoyées par le dépôt", async () => {
    const divisions = [
      { id: 1, label: "Culture" },
      { id: 2, label: "Finances" },
    ];
    mockedReadAllActive.mockResolvedValue(divisions);

    const response = await build().inject({
      method: "GET",
      url: "/api/divisions",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(divisions);
    expect(mockedReadAllActive).toHaveBeenCalledTimes(1);
  });

  it("répond 200 avec une liste vide quand il n'y a aucune division active", async () => {
    mockedReadAllActive.mockResolvedValue([]);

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
    mockedReadAllActive.mockRejectedValue(new Error(message));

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
