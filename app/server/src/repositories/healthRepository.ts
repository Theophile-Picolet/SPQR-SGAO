import client from "../config/client";

// Reaches the database with the lightest possible query
export async function ping(): Promise<void> {
  await client.query("SELECT 1");
}
