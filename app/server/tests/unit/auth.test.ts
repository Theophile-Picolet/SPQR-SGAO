import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import { hashSync, verify } from "@node-rs/argon2";
import Fastify from "fastify";
import * as auth from "../../src/middlewares/auth";
import errorHandler from "../../src/middlewares/errorHandler";
import * as authSchema from "../../src/middlewares/schemas/authSchema";
import userRepository from "../../src/repositories/userRepository";

jest.mock("../../src/repositories/userRepository");

// La vraie vérification Argon2, enveloppée dans un espion pour contrôler qu'elle s'exécute toujours
jest.mock("@node-rs/argon2", () => {
  const actual = jest.requireActual("@node-rs/argon2");
  return { ...actual, verify: jest.fn(actual.verify) };
});

const mockedReadActiveByEmail = jest.mocked(userRepository.readActiveByEmail);
const mockedReadActiveById = jest.mocked(userRepository.readActiveById);
const mockedVerify = jest.mocked(verify);

const consultant = {
  id: 3,
  firstName: "Marie",
  lastName: "Petit",
  role: "consultant" as const,
  hashedPassword: hashSync("Bon-mdp-2026!"),
};

const testSecret = "secret-de-test-de-32-caracteres-au-moins";

// Application avec les mêmes plugins et les mêmes routes que app.ts, et un secret de test
function build(secret = testSecret) {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.register(cookie);
  app.register(jwt, {
    secret,
    cookie: { cookieName: "auth", signed: false },
    sign: { expiresIn: "1h" },
    verify: { onlyCookie: true },
  });
  app.post<{ Body: authSchema.LoginBody }>(
    "/api/auth/login",
    { preValidation: authSchema.validateLoginBody },
    auth.login,
  );
  app.get("/api/auth/account", { onRequest: auth.verify }, auth.sendUserData);
  app.post("/api/auth/logout", auth.logout);
  app.get(
    "/test/admin",
    { onRequest: [auth.verify, auth.authorize("admin")] },
    handler,
  );
  app.get(
    "/test/staff",
    { onRequest: [auth.verify, auth.authorize("admin", "manager")] },
    handler,
  );
  return app;
}

function postLogin(app: ReturnType<typeof build>, payload: object) {
  return app.inject({ method: "POST", url: "/api/auth/login", payload });
}

const body = { email: "marie.petit@example.com", password: "Bon-mdp-2026!" };

// Handler des routes de test d'authorize : sert à vérifier qu'il n'est jamais appelé en cas de refus
const handler = jest.fn(async () => ({ ok: true }));

afterEach(() => {
  jest.clearAllMocks();
});

describe("POST /api/auth/login : connexion réussie", () => {
  beforeEach(() => {
    mockedReadActiveByEmail.mockResolvedValue(consultant);
  });

  it("répond 200 avec { id, name, role }, sans le token dans le corps", async () => {
    const response = await postLogin(build(), body);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: 3,
      name: "Marie Petit",
      role: "consultant",
    });
  });

  it("cherche l'email sans espaces et en minuscules", async () => {
    await postLogin(build(), { ...body, email: " Marie.Petit@EXAMPLE.com " });

    expect(mockedReadActiveByEmail).toHaveBeenCalledWith(
      "marie.petit@example.com",
    );
  });

  it("pose le cookie auth HttpOnly, SameSite=Strict, sur tout le site, pour 1 heure", async () => {
    const response = await postLogin(build(), body);
    const cookieAuth = response.cookies.find((c) => c.name === "auth");

    expect(cookieAuth).toMatchObject({
      httpOnly: true,
      sameSite: "Strict",
      path: "/",
      maxAge: 3600,
    });
  });

  it("signe un token dont le payload est { id, role }, valable 1 heure", async () => {
    const app = build();

    const response = await postLogin(app, body);
    const token = response.cookies.find((c) => c.name === "auth")?.value;
    const payload = app.jwt.verify<{
      id: number;
      role: string;
      iat: number;
      exp: number;
    }>(token ?? "");

    expect(payload).toMatchObject({ id: 3, role: "consultant" });
    expect(payload.exp - payload.iat).toBe(3600);
  });
});

describe("POST /api/auth/login : identifiants refusés", () => {
  it("répond 401 sans cookie quand le mot de passe est faux", async () => {
    mockedReadActiveByEmail.mockResolvedValue(consultant);

    const response = await postLogin(build(), {
      ...body,
      password: "Faux-mdp-2026!",
    });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({
      message: "Email ou mot de passe incorrect.",
    });
    expect(response.cookies).toHaveLength(0);
  });

  it("répond le même 401 quand l'email est inconnu ou le compte désactivé, après une vérification Argon2", async () => {
    mockedReadActiveByEmail.mockResolvedValue(null);

    const response = await postLogin(build(), body);

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({
      message: "Email ou mot de passe incorrect.",
    });
    expect(mockedVerify).toHaveBeenCalledTimes(1);
  });
});

describe("POST /api/auth/login : validation Joi", () => {
  it.each([
    [
      "sans mot de passe",
      { email: body.email },
      "Mot de passe : le champ est obligatoire.",
    ],
    [
      "avec un mot de passe vide",
      { email: body.email, password: "" },
      "Mot de passe : le champ est obligatoire.",
    ],
    [
      "avec un mot de passe de 11 caractères",
      { email: body.email, password: "x".repeat(11) },
      "Mot de passe : minimum 12 caractères.",
    ],
    [
      "avec un mot de passe de 21 caractères",
      { email: body.email, password: "x".repeat(21) },
      "Mot de passe : maximum 20 caractères.",
    ],
    [
      "avec un email mal formé",
      { email: "marie", password: body.password },
      "Email : format invalide.",
    ],
    [
      "avec une extension de domaine hors de la liste officielle",
      { email: "marie.petit@sgao.test", password: body.password },
      "Email : format invalide.",
    ],
    [
      "avec un email de 51 caractères",
      { email: `${"x".repeat(39)}@example.com`, password: body.password },
      "Email : maximum 50 caractères.",
    ],
    [
      "avec un champ en trop",
      { ...body, role: "admin" },
      "Champ non autorisé.",
    ],
    [
      "sans email ni mot de passe",
      {},
      "Email : le champ est obligatoire. Mot de passe : le champ est obligatoire.",
    ],
  ])("répond 400 sans lire la base %s", async (_label, payload, message) => {
    const response = await postLogin(build(), payload);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ message });
    expect(mockedReadActiveByEmail).not.toHaveBeenCalled();
  });

  it("répond 400 sans corps", async () => {
    const response = await build().inject({
      method: "POST",
      url: "/api/auth/login",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      message: "Email et mot de passe requis.",
    });
  });
});

// Un token signé par l'application de test (ou par une autre, pour un token falsifié)
async function signToken(
  options: {
    secret?: string;
    clockTimestamp?: number;
    role?: "consultant" | "manager" | "admin";
  } = {},
) {
  const signer = build(options.secret);
  await signer.ready();
  return signer.jwt.sign(
    { id: 3, role: options.role ?? "consultant" },
    options.clockTimestamp
      ? { clockTimestamp: options.clockTimestamp }
      : undefined,
  );
}

function getAccount(app: ReturnType<typeof build>, token?: string) {
  return app.inject({
    method: "GET",
    url: "/api/auth/account",
    cookies: token ? { auth: token } : undefined,
  });
}

const invalidSessionError = { message: "Session expirée ou invalide." };

describe("GET /api/auth/account : auth.verify", () => {
  it("répond 200 avec l'utilisateur relu en base, et son rôle à jour plutôt que celui du token", async () => {
    mockedReadActiveById.mockResolvedValue({ ...consultant, role: "manager" });

    const response = await getAccount(build(), await signToken());

    expect(mockedReadActiveById).toHaveBeenCalledWith(3);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      id: 3,
      name: "Marie Petit",
      role: "manager",
    });
  });

  it("répond 401 sans cookie, sans lire la base", async () => {
    const response = await getAccount(build());

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual(invalidSessionError);
    expect(mockedReadActiveById).not.toHaveBeenCalled();
  });

  it("répond 401 pour un token signé avec un autre secret", async () => {
    const forged = await signToken({
      secret: "autre-secret-de-32-caracteres-au-moins",
    });

    const response = await getAccount(build(), forged);

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual(invalidSessionError);
  });

  it("répond 401 pour un token expiré", async () => {
    // Signé il y a 2 heures, valable 1 heure
    const expired = await signToken({
      clockTimestamp: Date.now() - 2 * 3600 * 1000,
    });

    const response = await getAccount(build(), expired);

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual(invalidSessionError);
  });

  it("répond 401 quand le compte a été désactivé depuis la connexion", async () => {
    mockedReadActiveById.mockResolvedValue(null);

    const response = await getAccount(build(), await signToken());

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual(invalidSessionError);
  });

  it("ignore un token envoyé dans l'en-tête Authorization", async () => {
    const response = await build().inject({
      method: "GET",
      url: "/api/auth/account",
      headers: { authorization: `Bearer ${await signToken()}` },
    });

    expect(response.statusCode).toBe(401);
  });

  it("répond 500 sans détail, et pas 401, quand la base ne répond pas", async () => {
    mockedReadActiveById.mockRejectedValue(new Error("connect ECONNREFUSED"));

    const response = await getAccount(build(), await signToken());

    expect(response.statusCode).toBe(500);
    expect(response.json().message).toBe("Une erreur interne est survenue.");
  });
});

describe("auth.authorize", () => {
  function getAs(url: string, token?: string) {
    return build().inject({
      method: "GET",
      url,
      cookies: token ? { auth: token } : undefined,
    });
  }

  it("laisse passer un rôle de la liste", async () => {
    mockedReadActiveById.mockResolvedValue({ ...consultant, role: "admin" });

    const response = await getAs(
      "/test/admin",
      await signToken({ role: "admin" }),
    );

    expect(response.statusCode).toBe(200);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("accepte chacun des rôles listés", async () => {
    mockedReadActiveById.mockResolvedValue({ ...consultant, role: "manager" });

    const response = await getAs(
      "/test/staff",
      await signToken({ role: "manager" }),
    );

    expect(response.statusCode).toBe(200);
  });

  it("répond 403 à un rôle absent de la liste, sans appeler la route", async () => {
    mockedReadActiveById.mockResolvedValue(consultant);

    const response = await getAs("/test/admin", await signToken());

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual({ message: "Accès refusé." });
    expect(handler).not.toHaveBeenCalled();
  });

  it("répond 401, et pas 403, sans cookie", async () => {
    const response = await getAs("/test/admin");

    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual(invalidSessionError);
    expect(handler).not.toHaveBeenCalled();
  });

  it("juge le rôle lu en base, pas celui du token", async () => {
    // Token de consultant, compte promu admin depuis la connexion
    mockedReadActiveById.mockResolvedValue({ ...consultant, role: "admin" });

    const promoted = await getAs("/test/admin", await signToken());

    expect(promoted.statusCode).toBe(200);

    // Token d'admin, compte rétrogradé en consultant depuis la connexion
    mockedReadActiveById.mockResolvedValue(consultant);

    const demoted = await getAs(
      "/test/admin",
      await signToken({ role: "admin" }),
    );

    expect(demoted.statusCode).toBe(403);
  });
});

describe("POST /api/auth/logout", () => {
  it("répond 200 et efface le cookie auth (Max-Age=0), même sans session", async () => {
    const response = await build().inject({
      method: "POST",
      url: "/api/auth/logout",
    });
    const cookieAuth = response.cookies.find((c) => c.name === "auth");

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ message: "Déconnexion réussie." });
    expect(cookieAuth).toMatchObject({
      value: "",
      maxAge: 0,
      path: "/",
      httpOnly: true,
      sameSite: "Strict",
    });
  });
});
