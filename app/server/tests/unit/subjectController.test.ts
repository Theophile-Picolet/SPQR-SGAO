import Fastify from "fastify";
import { browse } from "../../src/controllers/subjectController";
import errorHandler from "../../src/middlewares/errorHandler";
import subjectRepository from "../../src/repositories/subjectRepository";

jest.mock("../../src/repositories/subjectRepository");

const mockedReadAllActive = jest.mocked(subjectRepository.readAllActive);

function build() {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.get("/api/subjects", browse);
  return app;
}

afterEach(() => {
  jest.resetAllMocks();
});

describe("subjectController.browse", () => {
  it("répond 200 avec les sujets actifs renvoyées par le dépôt", async () => {
    const subjects = [
      { id: 1, label: "Contrôle de gestion" },
      { id: 2, label: "Direction par intérim" },
    ];
    mockedReadAllActive.mockResolvedValue(subjects);

    const response = await build().inject({
      method: "GET",
      url: "/api/subjects",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(subjects);
    expect(mockedReadAllActive).toHaveBeenCalledTimes(1);
  });

  it("répond 200 avec une liste vide quand il n'y a aucun sujet actif", async () => {
    mockedReadAllActive.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/subjects",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it.each([
    ["base arrêtée", "connect ECONNREFUSED 127.0.0.1:5432"],
    ["relation absente", 'relation "subjects" does not exist'],
    [
      "authentification refusée",
      "password authentication failed for user sgao",
    ],
  ])("répond 500 sans détail technique : %s", async (_label, message) => {
    mockedReadAllActive.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/subjects",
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
