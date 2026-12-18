// Applies prisma/migrations to DATABASE_URL, like `prisma migrate deploy`, but through the DNS fallback in server/dns-fallback.ts.
// Use it when the Prisma CLI cannot resolve the database host (its engine only knows the system DNS).
// Bookkeeping goes in the same _prisma_migrations table with the same checksums, so `prisma migrate deploy` works afterwards.
import "dotenv/config";
import { createHash, randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import pg from "pg";
import { createFallbackStream } from "../server/dns-fallback.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const servers = (process.env.DNS_FALLBACK_SERVERS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const client = new pg.Client({ connectionString: url, ...(servers.length ? { stream: createFallbackStream(servers) } : {}) });
const dir = join(process.cwd(), "prisma", "migrations");

await client.connect();
try {
  await client.query(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id" VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "finished_at" TIMESTAMPTZ,
    "migration_name" VARCHAR(255) NOT NULL,
    "logs" TEXT,
    "rolled_back_at" TIMESTAMPTZ,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count" INTEGER NOT NULL DEFAULT 0
  )`);
  const done = new Map(
    (await client.query(`SELECT migration_name, checksum FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`)).rows.map(
      (r) => [r.migration_name, r.checksum],
    ),
  );

  const names = (await readdir(dir, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  let applied = 0;
  for (const name of names) {
    const sql = await readFile(join(dir, name, "migration.sql"), "utf8");
    const checksum = createHash("sha256").update(sql).digest("hex");
    if (done.has(name)) {
      if (done.get(name) !== checksum) console.warn(`! ${name}: file changed since it was applied`);
      continue;
    }
    console.log(`Applying ${name}`);
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        `INSERT INTO "_prisma_migrations" (id, checksum, migration_name, finished_at, applied_steps_count) VALUES ($1, $2, $3, now(), 1)`,
        [randomUUID(), checksum, name],
      );
      await client.query("COMMIT");
      applied += 1;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
  console.log(applied ? `Done. Applied ${applied} migration(s).` : "Database is up to date.");
} finally {
  await client.end();
}
