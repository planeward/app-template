import { getRequest } from "@tanstack/react-start/server";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "./env";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

// Keyed by the current request, so each Worker request gets its own client and
// it is garbage-collected with the request.
const clients = new WeakMap<Request, Database>();

/**
 * The database client for the current request. Workers can't reuse a socket
 * opened by another request, so never keep a client in module scope here.
 * postgres.js connects lazily, so calling this costs nothing until a query.
 */
export function getDb(): Database {
  const request = getRequest();
  let db = clients.get(request);
  if (!db) {
    db = drizzle(postgres(env.DATABASE_URL, { max: 1 }), { schema });
    clients.set(request, db);
  }
  return db;
}
