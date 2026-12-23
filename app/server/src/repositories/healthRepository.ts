import client from "../config/client";

// Atteint la base avec la requête la plus légère possible
export async function ping(): Promise<void> {
  await client.query("SELECT 1");
}
