import Fastify from "fastify";
import { browse } from "../../src/controllers/communityController";
import errorHandler from "../../src/middlewares/errorHandler";
import communityRepository from "../../src/repositories/communityRepository";

jest.mock("../../src/repositories/communityRepository");

const mockedReadAllActive = jest.mocked(communityRepository.readAllActive);

function build() {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.get("/api/communities", browse);
  return app;
}

afterEach(() => {
  jest.resetAllMocks();
});

describe("communityController.browse", () => {
  it("répond 200 avec les collectivités actives renvoyées par le dépôt", async () => {
    const communities = [
      { id: 1, label: "Commune de Brumelin" },
      { id: 2, label: "Région Aurelande" },
    ];
    mockedReadAllActive.mockResolvedValue(communities);

    const response = await build().inject({
      method: "GET",
      url: "/api/communities",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(communities);
    expect(mockedReadAllActive).toHaveBeenCalledTimes(1);
  });

  it("répond 200 avec une liste vide quand il n'y a aucune collectivité active", async () => {
    mockedReadAllActive.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/communities",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it.each([
    ["base arrêtée", "connect ECONNREFUSED 127.0.0.1:5432"],
    ["relation absente", 'relation "communities" does not exist'],
    [
      "authentification refusée",
      "password authentication failed for user sgao",
    ],
  ])("répond 500 sans détail technique : %s", async (_label, message) => {
    mockedReadAllActive.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/communities",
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
