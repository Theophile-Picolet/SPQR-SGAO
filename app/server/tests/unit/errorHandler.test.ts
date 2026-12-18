import Fastify from "fastify";
import errorHandler from "../../src/middlewares/errorHandler";

// Application avec seulement le filet de sécurité et une route qui échoue exprès
function build(error: Error) {
  const app = Fastify();
  app.setErrorHandler(errorHandler);
  app.get("/down", async () => {
    throw error;
  });
  return app;
}

describe("errorHandler", () => {
  it("renvoie un message générique pour une erreur inattendue (500)", async () => {
    const app = build(
      new Error("password authentication failed for user sgao on db:5432"),
    );

    const response = await app.inject({ method: "GET", url: "/down" });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({
      statusCode: 500,
      error: "Internal Server Error",
      message: "Une erreur interne est survenue.",
    });
    expect(response.body).not.toContain("password");
    expect(response.body).not.toContain("5432");
  });

  it("masque aussi le détail des autres erreurs serveur (503)", async () => {
    const error = Object.assign(new Error("connect ECONNREFUSED 127.0.0.1"), {
      statusCode: 503,
    });
    const app = build(error);

    const response = await app.inject({ method: "GET", url: "/down" });

    expect(response.statusCode).toBe(503);
    expect(response.json().message).toBe("Une erreur interne est survenue.");
    expect(response.body).not.toContain("ECONNREFUSED");
  });

  it("renvoie un libellé par défaut pour un code d'erreur inconnu de Node (599)", async () => {
    const error = Object.assign(new Error("custom failure"), {
      statusCode: 599,
    });
    const app = build(error);

    const response = await app.inject({ method: "GET", url: "/down" });

    expect(response.statusCode).toBe(599);
    expect(response.json().error).toBe("Internal Server Error");
    expect(response.body).not.toContain("custom failure");
  });

  it("garde le message d'une erreur client (400)", async () => {
    const error = Object.assign(new Error("page must be a number"), {
      statusCode: 400,
    });
    const app = build(error);

    const response = await app.inject({ method: "GET", url: "/down" });

    expect(response.statusCode).toBe(400);
    expect(response.json().message).toBe("page must be a number");
  });
});
