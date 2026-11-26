import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import pg from "pg";

import * as schema from "./schema";

type Database = NeonHttpDatabase<typeof schema>;

let client: Database | undefined;

function buildClient(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL não configurada. Copie .env.example para .env.local e preencha a URL do Neon.",
    );
  }

  // Em produção usamos o driver HTTP do Neon. Para testes locais com um
  // Postgres na sua máquina, usamos o driver node-postgres.
  if (url.includes("localhost") || url.includes("127.0.0.1")) {
    const pool = new pg.Pool({ connectionString: url });
    return drizzlePg(pool, { schema }) as unknown as Database;
  }

  return drizzleNeon(neon(url), { schema });
}

export function getDb() {
  if (!client) client = buildClient();
  return client;
}
