import request from "supertest";
import { compose } from "../helpers/compose";
import { loginCookie } from "../helpers/session";

// Tests sur les vrais conteneurs (npm run docker:up), avec les lignes de database/test-data.sql
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

type Option = { id: number; label: string };

let cookie = "";
// Identifiants lus dans le jeu de test avant les tests
let divisionId = 0;
let communityId = 0;
let subjectId = 0;
let directId = 0;
let otherTypeId = 0;
let archivedDivisionId = 0;
// Références créées par les tests, supprimées à la fin pour ne pas fausser les autres tests
const createdIds: number[] = [];

// Exécute une requête SQL dans le conteneur db et renvoie le résultat brut (-tA : sans en-tête ni bordure)
function runSql(query: string) {
  return compose(
    "exec",
    "-T",
    "db",
    "sh",
    "-c",
    `psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tA -c "${query}"`,
  )
    .toString()
    .trim();
}

function get(url: string) {
  return request(baseUrl).get(url).set("Cookie", cookie);
}

function postReference(payload: object) {
  return request(baseUrl)
    .post("/api/references")
    .set("Cookie", cookie)
    .send(payload);
}

beforeAll(async () => {
  cookie = await loginCookie(baseUrl);

  const divisions: Option[] = (await get("/api/divisions")).body;
  const communities: Option[] = (await get("/api/communities")).body;
  const subjects: Option[] = (await get("/api/subjects")).body;
  const consultations: Option[] = (await get("/api/consultations")).body;

  divisionId = divisions[0]?.id ?? 0;
  communityId = communities[0]?.id ?? 0;
  subjectId = subjects[0]?.id ?? 0;
  directId = consultations.find((c) => c.label === "Direct")?.id ?? 0;
  otherTypeId = consultations.find((c) => c.label === "Autre")?.id ?? 0;
  // « Archives » est désactivée : elle n'est pas dans GET /api/divisions, on lit son id en base
  archivedDivisionId = Number(
    runSql("SELECT id FROM divisions WHERE label = 'Archives'"),
  );
});

afterAll(() => {
  if (createdIds.length > 0) {
    runSql(`DELETE FROM tenders WHERE id IN (${createdIds.join(", ")})`);
  }
});

// Corps valide : AO en cours, type Direct, sans date de retour ni précision
function validBody() {
  return {
    divisionId,
    communityId,
    subjectId,
    consultationId: directId,
    sendDate: "2026-11-02",
    quotePrice: 15000,
    result: "En cours",
  };
}

describe("POST /api/references", () => {
  it("répond 201 avec l'identifiant, et la référence est enregistrée", async () => {
    const response = await postReference({
      ...validBody(),
      note: "Créée par les tests d'intégration",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      message: "Référence créée.",
      id: expect.any(Number),
    });
    createdIds.push(response.body.id);

    const detail = await get(`/api/references/${response.body.id}`);
    expect(detail.status).toBe(200);
    expect(detail.body).toMatchObject({
      id: response.body.id,
      divisionId,
      communityId,
      subjectId,
      consultationId: directId,
      consultationDetail: null,
      sendDate: "2026-11-02",
      returnDate: null,
      quotePrice: "15000.00",
      result: "En cours",
      pricePosition: null,
      techPosition: null,
      note: "Créée par les tests d'intégration",
      winPrice: null,
      winnerName: null,
      discount: null,
      finalAmount: null,
    });
  });

  it("répond 201 avec le positionnement prix et technique, relu dans le détail", async () => {
    const response = await postReference({
      ...validBody(),
      pricePosition: "19,34/40",
      techPosition: "16/30 références ; 10/30 méthodologie ; TOTAL : 41/60",
    });

    expect(response.status).toBe(201);
    createdIds.push(response.body.id);

    const detail = await get(`/api/references/${response.body.id}`);
    expect(detail.body).toMatchObject({
      pricePosition: "19,34/40",
      techPosition: "16/30 références ; 10/30 méthodologie ; TOTAL : 41/60",
    });
  });

  it("répond 201 pour une AO perdue avec sa date de retour (RG19)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Perdue",
      returnDate: "2026-12-15",
    });

    expect(response.status).toBe(201);
    createdIds.push(response.body.id);
  });

  it("répond 201 pour le type Autre avec sa précision (RG18)", async () => {
    const response = await postReference({
      ...validBody(),
      consultationId: otherTypeId,
      consultationDetail: "Accord-cadre régional",
    });

    expect(response.status).toBe(201);
    createdIds.push(response.body.id);
  });

  it("répond 400 avec les champs obligatoires manquants (Joi)", async () => {
    const response = await postReference({});

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message:
        "Division : obligatoire. Collectivité : obligatoire. Sujet : obligatoire. " +
        "Type de consultation : obligatoire. Date d'envoi : obligatoire. " +
        "Montant HT : obligatoire. Résultat : obligatoire.",
    });
  });

  it("répond 400 pour un champ non autorisé (Joi)", async () => {
    const response = await postReference({
      ...validBody(),
      finalAmount: 14000,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "Champ non autorisé." });
  });

  it("répond 400 pour une division désactivée (RG14)", async () => {
    const response = await postReference({
      ...validBody(),
      divisionId: archivedDivisionId,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Division : valeur inexistante ou désactivée.",
    });
  });

  it("répond 400 pour un sujet inexistant (RG14)", async () => {
    const response = await postReference({
      ...validBody(),
      subjectId: 999999,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Sujet : valeur inexistante ou désactivée.",
    });
  });

  it("répond 400 pour le type Autre sans précision (RG18)", async () => {
    const response = await postReference({
      ...validBody(),
      consultationId: otherTypeId,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Précision : obligatoire pour le type Autre.",
    });
  });

  it("répond 400 pour une précision avec le type Direct (RG18)", async () => {
    const response = await postReference({
      ...validBody(),
      consultationDetail: "Accord-cadre régional",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Précision : seulement pour le type Autre.",
    });
  });

  it("répond 400 pour une AO perdue sans date de retour (RG19)", async () => {
    const response = await postReference({ ...validBody(), result: "Perdue" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message:
        "Date de retour : obligatoire pour un résultat Remportée ou Perdue.",
    });
  });

  it("répond 400 pour une AO en cours avec une date de retour (RG19)", async () => {
    const response = await postReference({
      ...validBody(),
      returnDate: "2026-12-15",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message:
        "Date de retour : seulement pour un résultat Remportée ou Perdue.",
    });
  });

  it("répond 201 pour une AO remportée, avec SPQR posé comme cabinet retenu (RG16)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Remportée",
      returnDate: "2026-12-15",
    });

    expect(response.status).toBe(201);
    createdIds.push(response.body.id);

    const detail = await get(`/api/references/${response.body.id}`);
    expect(detail.body).toMatchObject({
      result: "Remportée",
      winnerName: "SPQR",
      winPrice: null,
      finalAmount: "15000.00",
    });
  });

  it("répond 201 pour une AO perdue avec le cabinet retenu et son prix (RG16)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Perdue",
      returnDate: "2026-12-15",
      winPrice: 42000,
      winnerName: "Cabinet Alpha",
    });

    expect(response.status).toBe(201);
    createdIds.push(response.body.id);

    const detail = await get(`/api/references/${response.body.id}`);
    expect(detail.body).toMatchObject({
      result: "Perdue",
      winnerName: "Cabinet Alpha",
      winPrice: "42000.00",
      finalAmount: "15000.00",
    });
  });

  it("répond 400 pour un prix concurrent sur une AO remportée (RG16)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Remportée",
      returnDate: "2026-12-15",
      winPrice: 42000,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Prix concurrent gagnant : seulement pour un résultat Perdue.",
    });
  });

  it("répond 400 pour un autre cabinet que SPQR sur une AO remportée (RG16)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Remportée",
      returnDate: "2026-12-15",
      winnerName: "Cabinet Alpha",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Cabinet retenu : SPQR pour un résultat Remportée.",
    });
  });

  it("répond 400 pour un cabinet retenu sur une AO en cours (RG16)", async () => {
    const response = await postReference({
      ...validBody(),
      winnerName: "Cabinet Alpha",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message:
        "Cabinet retenu : seulement pour un résultat Remportée ou Perdue.",
    });
  });

  it("répond 201 pour une AO remportée avec remise, avec le montant final calculé (RG17)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Remportée",
      returnDate: "2026-12-15",
      discount: 10,
    });

    expect(response.status).toBe(201);
    createdIds.push(response.body.id);

    const detail = await get(`/api/references/${response.body.id}`);
    expect(detail.body).toMatchObject({
      quotePrice: "15000.00",
      discount: "10.00",
      finalAmount: "13500.00",
    });
  });

  it("répond 400 pour une remise sur une AO perdue (RG17)", async () => {
    const response = await postReference({
      ...validBody(),
      result: "Perdue",
      returnDate: "2026-12-15",
      discount: 10,
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Remise : seulement pour un résultat Remportée.",
    });
  });

  it("répond 401 sans session, sans rien enregistrer", async () => {
    const response = await request(baseUrl)
      .post("/api/references")
      .send(validBody());

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Session expirée ou invalide." });
  });
});
