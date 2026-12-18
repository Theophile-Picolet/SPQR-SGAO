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
