import request from "supertest";
import { compose } from "../helpers/compose";

// Tests sur les vrais conteneurs (npm run docker:up), avec les comptes de database/test-data.sql
const baseUrl =
  process.env.TEST_API_URL ??
  `http://127.0.0.1:${process.env.APP_PORT ?? "3001"}`;

const consultant = {
  email: "consultant@example.com",
  password: "Y!wYD@5kQM2SSpr+",
};
const inactive = {
  email: "inactive@example.com",
  password: "SBg5M!+6rvSQ*vmG",
};

const errorMessage = { message: "Email ou mot de passe incorrect." };

function login(body: object) {
  return request(baseUrl).post("/api/auth/login").send(body);
}

describe("POST /api/auth/login", () => {
  it("répond 200 avec { id, name, role } et pose le cookie auth", async () => {
    const response = await login(consultant);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: expect.any(Number),
      name: "consultant SGAO3",
      role: "consultant",
    });

    const cookies = response.headers["set-cookie"] as unknown as string[];
    const cookieAuth = cookies.find((c) => c.startsWith("auth="));
    expect(cookieAuth).toBeDefined();
    for (const attribute of [
      "HttpOnly",
      "Secure",
      "SameSite=Strict",
      "Path=/",
      "Max-Age=3600",
    ]) {
      expect(cookieAuth).toContain(attribute);
    }
  });

  it.each([
    ["mot de passe faux", { ...consultant, password: "Faux-mdp-2026!" }],
    ["email inconnu", { ...consultant, email: "inconnu@example.com" }],
    ["compte désactivé", inactive],
  ])("répond le même 401 sans cookie : %s", async (_label, body) => {
    const response = await login(body);

    expect(response.status).toBe(401);
    expect(response.body).toEqual(errorMessage);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("répond 400 avec le message Joi quand le corps est invalide", async () => {
    const response = await login({ email: consultant.email });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Mot de passe : le champ est obligatoire.",
    });
  });

  it("n'écrit ni le mot de passe ni le hash dans les journaux du serveur", async () => {
    await login(consultant);

    const logs = compose("logs", "server").toString();

    expect(logs).not.toContain(consultant.password);
    expect(logs).not.toContain("$argon2id$");
  });
});

// Le cookie `auth` posé par une connexion réussie, prêt à renvoyer dans l'en-tête Cookie
async function loginCookie() {
  const response = await login(consultant);
  const cookies = response.headers["set-cookie"] as unknown as string[];
  return cookies.find((c) => c.startsWith("auth="))?.split(";")[0] ?? "";
}

function getAccount(cookie?: string) {
  const req = request(baseUrl).get("/api/auth/account");
  return cookie ? req.set("Cookie", cookie) : req;
}

// Active ou désactive le compte consultant directement dans la base du conteneur db
function setConsultantActive(active: boolean) {
  compose(
    "exec",
    "-T",
    "db",
    "sh",
    "-c",
    `psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "UPDATE users SET is_active = ${active} WHERE email = '${consultant.email}'"`,
  );
}

const sessionError = { message: "Session expirée ou invalide." };

describe("GET /api/auth/account", () => {
  it("répond 200 avec l'utilisateur connecté", async () => {
    const response = await getAccount(await loginCookie());

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: expect.any(Number),
      name: "consultant SGAO3",
      role: "consultant",
    });
  });

  it("répond 401 sans cookie", async () => {
    const response = await getAccount();

    expect(response.status).toBe(401);
    expect(response.body).toEqual(sessionError);
  });

  it("répond 401 pour un token falsifié (payload réécrit en admin, signature d'origine)", async () => {
    const token = (await loginCookie()).replace("auth=", "");
    const [header, payload, signature] = token.split(".");
    const decoded = JSON.parse(
      Buffer.from(payload ?? "", "base64url").toString(),
    );
    const forgedPayload = Buffer.from(
      JSON.stringify({ ...decoded, role: "admin" }),
    ).toString("base64url");

    const response = await getAccount(
      `auth=${header}.${forgedPayload}.${signature}`,
    );

    expect(response.status).toBe(401);
    expect(response.body).toEqual(sessionError);
  });

  it("répond 401 quand le compte est désactivé après la connexion", async () => {
    const cookie = await loginCookie();
    setConsultantActive(false);
    try {
      const response = await getAccount(cookie);

      expect(response.status).toBe(401);
      expect(response.body).toEqual(sessionError);
    } finally {
      setConsultantActive(true);
    }
  });
});

describe("POST /api/auth/logout", () => {
  it("répond 200 et efface le cookie auth", async () => {
    const response = await request(baseUrl)
      .post("/api/auth/logout")
      .set("Cookie", await loginCookie());
    const cookies = response.headers["set-cookie"] as unknown as string[];
    const cookieAuth = cookies.find((c) => c.startsWith("auth="));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: "Déconnexion réussie." });
    expect(cookieAuth).toMatch(/^auth=;/);
    expect(cookieAuth).toContain("Max-Age=0");
  });
});
