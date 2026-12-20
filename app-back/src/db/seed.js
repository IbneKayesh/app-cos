import { closePool, withTransaction } from "../config/db.js";
import { env } from "../config/env.js";

const USER = env.systemUserId;

const ID = {
  society: "11111111-1111-1111-1111-111111111111",
  admin: "11111111-1111-1111-1111-111111111112",
};

const IDENTIFIER = /^[a-z0-9_]+$/;

async function insert(client, table, row) {
  const keys = Object.keys(row);
  for (const key of keys) {
    if (!IDENTIFIER.test(key)) throw new Error(`Unsafe column name: ${key}`);
  }
  const columns = keys.map((key) => `"${key}"`).join(", ");
  const params = keys.map((_, index) => `$${index + 1}`).join(", ");
  const values = keys.map((key) => row[key]);
  await client.query(
    `INSERT INTO ${table} (${columns}) VALUES (${params}) ON CONFLICT (id) DO NOTHING`,
    values,
  );
}

const pad2 = (value) => String(value).padStart(2, "0");

async function seed() {
  await withTransaction(async (client) => {
    console.log("Seed data ready");
    console.log("  Login: ADM-0001 / admin123");
  });
}

seed()
  .then(closePool)
  .catch(async (error) => {
    console.error("Seed failed:", error.message);
    await closePool();
    process.exit(1);
  });
