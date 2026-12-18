import request from "supertest";

// Compte consultant de database/test-data.sql : connecté, il lit toutes les routes ouvertes à tout utilisateur (RG8)
export const consultant = {
  email: "consultant@example.com",
  password: "Y!wYD@5kQM2SSpr+",
};

// Connecte le consultant et renvoie son cookie de session (« auth=... »), à poser sur les routes protégées
export async function loginCookie(baseUrl: string) {
  const response = await request(baseUrl)
    .post("/api/auth/login")
    .send(consultant);
  const cookies = response.headers["set-cookie"] as unknown as string[];
  return cookies.find((c) => c.startsWith("auth="))?.split(";")[0] ?? "";
}
