import request from "supertest";
import { loginCookie } from "../helpers/session";

// Tests sur les vrais conteneurs (npm run docker:up), avec les lignes de database/test-data.sql
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

// 19 références dans test-data.sql, dont une désactivée
const ACTIVE_REFERENCES = 18;

let cookie = "";
beforeAll(async () => {
  cookie = await loginCookie(baseUrl);
});

// GET avec la session du consultant : ces routes sont réservées aux utilisateurs connectés (RG8)
function get(url: string) {
  return request(baseUrl).get(url).set("Cookie", cookie);
}

describe("GET /api/references", () => {
  it("répond 200 avec la première page des références actives, 10 par page", async () => {
    const response = await get("/api/references");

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
    const response = await get("/api/references?page=2");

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

type Row = {
  id: number;
  divisionLabel: string | null;
  communityLabel: string | null;
  sendDate: string;
  result: string | null;
  amount: string | null;
};

// Toutes les pages d'une recherche : le résultat attendu de chaque filtre est calculé sur la liste complète
async function readAll(query = "") {
  const rows: Row[] = [];
  let page = 1;
  let totalPages = 1;
  let total = 0;
  while (page <= totalPages) {
    const response = await get(`/api/references?${query}&page=${page}`);
    expect(response.status).toBe(200);
    rows.push(...response.body.data);
    totalPages = response.body.totalPages;
    total = response.body.total;
    page++;
  }
  return { ids: rows.map((row) => row.id), rows, total };
}

describe("GET /api/references avec filtres", () => {
  let all: Row[] = [];
  // Identifiants de division et de collectivité de la référence 1 (Finances, Commune de Brumelin)
  let divisionId = 0;
  let communityId = 0;

  beforeAll(async () => {
    all = (await readAll()).rows;
    const detail = await get("/api/references/1");
    divisionId = detail.body.divisionId;
    communityId = detail.body.communityId;
  });

  // Chaque filtre doit garder une partie des références, ni aucune ni toutes, dans l'ordre de la liste
  async function expectFilter(query: string, keep: (row: Row) => boolean) {
    const expected = all.filter(keep).map((row) => row.id);
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(all.length);

    const { ids, total } = await readAll(query);
    expect(ids).toEqual(expected);
    expect(total).toBe(expected.length);
  }

  it("filtre par division", async () => {
    await expectFilter(
      `divisionId=${divisionId}`,
      (row) => row.divisionLabel === "Finances",
    );
  });

  it("filtre par collectivité", async () => {
    await expectFilter(
      `communityId=${communityId}`,
      (row) => row.communityLabel === "Commune de Brumelin",
    );
  });

  it("filtre par année de la date d'envoi", async () => {
    await expectFilter("year=2025", (row) => row.sendDate.startsWith("2025"));
  });

  it("filtre par montant affiché, bornes comprises", async () => {
    await expectFilter("minAmount=20000&maxAmount=60000", (row) => {
      const amount = Number(row.amount);
      return row.amount !== null && amount >= 20000 && amount <= 60000;
    });
  });

  it("filtre par résultat", async () => {
    await expectFilter("result=Perdue", (row) => row.result === "Perdue");
  });

  it("combine les filtres", async () => {
    await expectFilter(
      `divisionId=${divisionId}&year=2025&result=${encodeURIComponent("Remportée")}`,
      (row) =>
        row.divisionLabel === "Finances" &&
        row.sendDate.startsWith("2025") &&
        row.result === "Remportée",
    );
  });

  it("répond 400 avec le message du filtre invalide", async () => {
    const response = await get("/api/references?minAmount=5000&maxAmount=100");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message:
        "Montant maximum : doit être supérieur ou égal au montant minimum.",
    });
  });
});

describe("routes des références sans session", () => {
  it.each(["/api/references", "/api/references/kpi", "/api/references/1"])(
    "%s répond 401",
    async (url) => {
      const response = await request(baseUrl).get(url);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        message: "Session expirée ou invalide.",
      });
    },
  );
});

describe("GET /api/references/:id", () => {
  it("répond 200 avec toutes les informations de la référence", async () => {
    const response = await get("/api/references/1");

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
    const response = await get("/api/references/19");

    expect(response.status).toBe(404);
  });

  it.each(["9999", "abc"])("répond 404 pour l'identifiant %s", async (id) => {
    const response = await get(`/api/references/${id}`);

    expect(response.status).toBe(404);
  });
});

describe("GET /api/references/kpi", () => {
  // 18 références actives : 4 remportées, 5 perdues, 6 en cours et 3 en attente (non comptées par la carte).
  // La référence désactivée (perdue) n'est pas comptée.
  it("répond 200 avec le total et le nombre de références actives par résultat", async () => {
    const response = await get("/api/references/kpi");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      total: ACTIVE_REFERENCES,
      won: 4,
      lost: 5,
      inProgress: 6,
    });
  });
});
