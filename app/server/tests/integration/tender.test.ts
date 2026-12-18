import request from "supertest";

// Tests sur les vrais conteneurs (npm run docker:up), avec les lignes de database/test-data.sql
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

// 19 références dans test-data.sql, dont une désactivée
const ACTIVE_REFERENCES = 18;

describe("GET /api/references", () => {
  it("répond 200 avec la première page des références actives, 10 par page", async () => {
    const response = await request(baseUrl).get("/api/references");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: expect.any(Array),
      page: 1,
      limit: 10,
      total: ACTIVE_REFERENCES,
      totalPages: 2,
    });
    expect(response.body.data).toHaveLength(10);
    expect(Object.keys(response.body.data[0]).sort()).toEqual(
      [
        "amount",
        "communityLabel",
        "consultationDetail",
        "consultationLabel",
        "divisionLabel",
        "id",
        "result",
        "returnDate",
        "sendDate",
        "subjectLabel",
      ].sort(),
    );
    expect(response.body.data[0].sendDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("renvoie la page demandée, les 8 dernières références", async () => {
    const response = await request(baseUrl).get("/api/references?page=2");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      page: 2,
      limit: 10,
      total: ACTIVE_REFERENCES,
      totalPages: 2,
    });
    expect(response.body.data).toHaveLength(ACTIVE_REFERENCES - 10);
  });
});

describe("GET /api/references/:id", () => {
  it("répond 200 avec toutes les informations de la référence", async () => {
    const response = await request(baseUrl).get("/api/references/1");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: 1,
      divisionLabel: "Finances",
      communityLabel: "Commune de Brumelin",
      consultationLabel: "Doubletrade",
      sendDate: "2025-02-10",
      returnDate: "2025-03-21",
      quotePrice: "18500.00",
      result: "Remportée",
      winnerName: "SPQR",
      discount: "5.00",
      finalAmount: "17575.00",
    });
    expect(response.body.divisionId).toEqual(expect.any(Number));
    expect(response.body).not.toHaveProperty("creator_id");
    expect(response.body).not.toHaveProperty("creatorId");
    expect(response.body).not.toHaveProperty("isActive");
  });

  // La 19e ligne de test-data.sql est celle qui est désactivée
  it("répond 404 pour une référence désactivée", async () => {
    const response = await request(baseUrl).get("/api/references/19");

    expect(response.status).toBe(404);
  });

  it.each(["9999", "abc"])("répond 404 pour l'identifiant %s", async (id) => {
    const response = await request(baseUrl).get(`/api/references/${id}`);

    expect(response.status).toBe(404);
  });
});

describe("GET /api/references/kpi", () => {
  // 18 références actives : 4 remportées, 5 perdues, 6 en cours et 3 en attente (non comptées par la carte).
  // La référence désactivée (perdue) n'est pas comptée.
  it("répond 200 avec le total et le nombre de références actives par résultat", async () => {
    const response = await request(baseUrl).get("/api/references/kpi");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      total: ACTIVE_REFERENCES,
      won: 4,
      lost: 5,
      inProgress: 6,
    });
  });
});
