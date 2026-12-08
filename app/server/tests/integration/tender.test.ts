import request from "supertest";

// Tests on the real containers (npm run docker:up), with the rows of database/test-data.sql
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

// 19 tenders in test-data.sql, one of them is deactivated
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
