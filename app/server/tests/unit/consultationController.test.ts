import Fastify from "fastify";
import { browse } from "../../src/controllers/consultationController";
import errorHandler from "../../src/middlewares/errorHandler";
import consultationRepository from "../../src/repositories/consultationRepository";

jest.mock("../../src/repositories/consultationRepository");

const mockedReadAllActive = jest.mocked(consultationRepository.readAllActive);

function build() {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.get("/api/consultations", browse);
  return app;
}

afterEach(() => {
  jest.resetAllMocks();
});

describe("consultationController.browse", () => {
  it("répond 200 avec les types de consultation actifs renvoyées par le dépôt", async () => {
    const consultations = [
      { id: 1, label: "Direct" },
      { id: 2, label: "Doubletrade" },
    ];
    mockedReadAllActive.mockResolvedValue(consultations);

    const response = await build().inject({
      method: "GET",
      url: "/api/consultations",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(consultations);
    expect(mockedReadAllActive).toHaveBeenCalledTimes(1);
  });

  it("répond 200 avec une liste vide quand il n'y a aucun type de consultation actif", async () => {
    mockedReadAllActive.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/consultations",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it.each([
    ["base arrêtée", "connect ECONNREFUSED 127.0.0.1:5432"],
    ["relation absente", 'relation "consultations" does not exist'],
    [
      "authentification refusée",
      "password authentication failed for user sgao",
    ],
  ])("répond 500 sans détail technique : %s", async (_label, message) => {
    mockedReadAllActive.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/consultations",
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
