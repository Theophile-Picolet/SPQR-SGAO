import Fastify from "fastify";
import { browse } from "../../src/controllers/tenderController";
import tenderRepository from "../../src/repositories/tenderRepository";

jest.mock("../../src/repositories/tenderRepository");

const mockedCount = jest.mocked(tenderRepository.countActive);
const mockedReadPage = jest.mocked(tenderRepository.readActivePage);

function build() {
  const app = Fastify();
  app.get("/api/references", browse);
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
      message: "Une erreur interne est survenue.",
    });
    expect(response.body).not.toContain(message);
  });
});
