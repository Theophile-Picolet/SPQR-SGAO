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
const mockedVerify = jest.mocked(verify);

const consultant = {
  id: 3,
  firstName: "Marie",
  lastName: "Petit",
  role: "consultant" as const,
  hashedPassword: hashSync("Bon-mdp-2026!"),
};

// Application avec les mêmes plugins que app.ts et un secret de test
function build() {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.register(cookie);
  app.register(jwt, {
    secret: "secret-de-test-de-32-caracteres-au-moins",
    cookie: { cookieName: "auth", signed: false },
    sign: { expiresIn: "1h" },
  });
  app.post<{ Body: authSchema.LoginBody }>(
    "/api/auth/login",
    { preValidation: authSchema.validateLogin },
    auth.login,
  );
  return app;
}

function postLogin(app: ReturnType<typeof build>, payload: object) {
  return app.inject({ method: "POST", url: "/api/auth/login", payload });
}

const body = { email: "marie.petit@example.com", password: "Bon-mdp-2026!" };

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
