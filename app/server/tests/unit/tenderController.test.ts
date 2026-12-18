import Fastify from "fastify";
import { browse, kpi, read } from "../../src/controllers/tenderController";
import errorHandler from "../../src/middlewares/errorHandler";
import type { TenderDetail } from "../../src/repositories/tenderRepository";
import tenderRepository from "../../src/repositories/tenderRepository";

jest.mock("../../src/repositories/tenderRepository");

const mockedCount = jest.mocked(tenderRepository.countActive);
const mockedReadPage = jest.mocked(tenderRepository.readActivePage);
const mockedReadActiveById = jest.mocked(tenderRepository.readActiveById);
const mockedReadKpi = jest.mocked(tenderRepository.readKpi);

function build() {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.get("/api/references/kpi", kpi);
  app.get("/api/references", browse);
  app.get("/api/references/:id", read);
  return app;
}

afterEach(() => {
  jest.resetAllMocks();
});

describe("tenderController.browse", () => {
  it("répond 200 avec la page demandée et ses informations de pagination", async () => {
    mockedCount.mockResolvedValue(45);
    mockedReadPage.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/references?page=3",
    });

    expect(mockedReadPage).toHaveBeenCalledWith(10, 20);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: [],
      page: 3,
      limit: 10,
      total: 45,
      totalPages: 5,
    });
  });

  it.each([
    ["absente", "/api/references"],
    ["nulle", "/api/references?page=0"],
    ["négative", "/api/references?page=-1"],
    ["non numérique", "/api/references?page=abc"],
  ])("renvoie la page 1 quand la page est %s", async (_label, url) => {
    mockedCount.mockResolvedValue(0);
    mockedReadPage.mockResolvedValue([]);

    const response = await build().inject({ method: "GET", url });

    expect(mockedReadPage).toHaveBeenCalledWith(10, 0);
    expect(response.json()).toMatchObject({ page: 1, totalPages: 0 });
  });

  it("répond 500 sans détail technique", async () => {
    const message = "connect ECONNREFUSED 127.0.0.1:5432";
    mockedCount.mockRejectedValue(new Error(message));
    mockedReadPage.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/references",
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

describe("tenderController.read", () => {
  const tender: TenderDetail = {
    id: 1,
    divisionId: 2,
    divisionLabel: "Finances",
    communityId: 3,
    communityLabel: "Commune de Brumelin",
    subjectId: 4,
    subjectLabel: "Contrôle de gestion",
    consultationId: 1,
    consultationLabel: "Direct",
    consultationDetail: null,
    sendDate: "2025-02-10",
    returnDate: "2025-03-21",
    quotePrice: "18500.00",
    result: "Remportée",
    pricePosition: null,
    techPosition: null,
    note: null,
    winPrice: null,
    winnerName: "SPQR",
    discount: "5.00",
    finalAmount: "17575.00",
    createdAt: new Date("2026-01-01T10:00:00Z"),
    updatedAt: new Date("2026-01-02T10:00:00Z"),
  };

  it("répond 200 avec la référence demandée", async () => {
    mockedReadActiveById.mockResolvedValue(tender);

    const response = await build().inject({
      method: "GET",
      url: "/api/references/1",
    });

    expect(mockedReadActiveById).toHaveBeenCalledWith(1);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(JSON.parse(JSON.stringify(tender)));
  });

  it("répond 404 quand la référence est absente ou désactivée", async () => {
    mockedReadActiveById.mockResolvedValue(null);

    const response = await build().inject({
      method: "GET",
      url: "/api/references/999",
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ message: "Référence introuvable." });
  });

  it.each(["abc", "1.5"])(
    "répond 404 sans interroger la base quand l'identifiant est %s",
    async (id) => {
      const response = await build().inject({
        method: "GET",
        url: `/api/references/${id}`,
      });

      expect(response.statusCode).toBe(404);
      expect(mockedReadActiveById).not.toHaveBeenCalled();
    },
  );

  it("répond 500 sans détail technique", async () => {
    const message = "connect ECONNREFUSED 127.0.0.1:5432";
    mockedReadActiveById.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/references/1",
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

describe("tenderController.kpi", () => {
  it("répond 200 avec le total et le nombre de références par résultat", async () => {
    const counts = { total: 18, won: 4, lost: 5, inProgress: 6 };
    mockedReadKpi.mockResolvedValue(counts);

    const response = await build().inject({
      method: "GET",
      url: "/api/references/kpi",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(counts);
  });

  it("répond 500 sans détail technique", async () => {
    const message = "connect ECONNREFUSED 127.0.0.1:5432";
    mockedReadKpi.mockRejectedValue(new Error(message));

    const response = await build().inject({
      method: "GET",
      url: "/api/references/kpi",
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
