import Fastify from "fastify";
import { browse, kpi, read } from "../../src/controllers/tenderController";
import errorHandler from "../../src/middlewares/errorHandler";
import * as tenderSchema from "../../src/middlewares/schemas/tenderSchema";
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
  app.get<{ Querystring: tenderSchema.TenderListQuery }>(
    "/api/references",
    { preValidation: tenderSchema.validateTenderFilters },
    browse,
  );
  app.get<{ Params: { id: string } }>("/api/references/:id", read);
  return app;
}

// Ce que reçoit le dépôt quand aucun filtre n'est donné
const noFilters = {
  divisionId: null,
  communityId: null,
  year: null,
  minAmount: null,
  maxAmount: null,
  result: null,
};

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

    expect(mockedReadPage).toHaveBeenCalledWith(noFilters, 10, 20);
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

    expect(mockedReadPage).toHaveBeenCalledWith(noFilters, 10, 0);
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

describe("tenderSchema.validateTenderFilters", () => {
  it("convertit les filtres en nombres et les passe au comptage et à la liste", async () => {
    mockedCount.mockResolvedValue(12);
    mockedReadPage.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: "/api/references?page=2&divisionId=3&communityId=4&year=2024&minAmount=1000&maxAmount=50000.5&result=Perdue",
    });

    const filters = {
      divisionId: 3,
      communityId: 4,
      year: 2024,
      minAmount: 1000,
      maxAmount: 50000.5,
      result: "Perdue",
    };
    expect(response.statusCode).toBe(200);
    expect(mockedCount).toHaveBeenCalledWith(filters);
    expect(mockedReadPage).toHaveBeenCalledWith(filters, 10, 10);
    expect(response.json()).toMatchObject({
      page: 2,
      total: 12,
      totalPages: 2,
    });
  });

  it("accepte un résultat avec espace et accent", async () => {
    mockedCount.mockResolvedValue(0);
    mockedReadPage.mockResolvedValue([]);

    const response = await build().inject({
      method: "GET",
      url: `/api/references?result=${encodeURIComponent("En suspens")}`,
    });

    expect(response.statusCode).toBe(200);
    expect(mockedCount).toHaveBeenCalledWith({
      ...noFilters,
      result: "En suspens",
    });
  });

  it.each([
    ["divisionId=abc", "Division : identifiant invalide."],
    ["divisionId=0", "Division : identifiant invalide."],
    ["communityId=1.5", "Collectivité : identifiant invalide."],
    ["year=24", "Année : format invalide."],
    ["year=deux-mille", "Année : format invalide."],
    ["minAmount=-1", "Montant minimum : doit être positif."],
    ["maxAmount=abc", "Montant maximum : format invalide."],
    [
      "minAmount=50000&maxAmount=1000",
      "Montant maximum : doit être supérieur ou égal au montant minimum.",
    ],
    ["result=Gagnée", "Résultat : valeur invalide."],
    ["tri=montant", "Paramètre non autorisé."],
  ])("répond 400 pour %s, sans lire la base", async (query, message) => {
    const response = await build().inject({
      method: "GET",
      url: `/api/references?${query}`,
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ message });
    expect(mockedCount).not.toHaveBeenCalled();
    expect(mockedReadPage).not.toHaveBeenCalled();
  });

  it("renvoie tous les messages quand plusieurs filtres sont invalides", async () => {
    const response = await build().inject({
      method: "GET",
      url: "/api/references?year=24&result=Gagnée",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      message: "Année : format invalide. Résultat : valeur invalide.",
    });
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
