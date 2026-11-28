#!/usr/bin/env node
/**
 * Copy the existing Bayt Al Rawdah tables from an old PostgreSQL database into Supabase.
 *
 * - The source database is only read (SELECT).
 * - The target uses INSERT ... ON CONFLICT DO NOTHING, so re-running is safe and never deletes data.
 * - Run this AFTER creating the Supabase schema (backend/prisma/supabase/schema.sql).
 * - Run it BEFORE adding new writes, so new auth/payment columns keep their defaults.
 */

require("dotenv").config();
const { Pool } = require("pg");

const TABLES = [
  "users",
  "categories",
  "products",
  "carts",
  "cart_items",
  "wishlists",
  "addresses",
  "orders",
  "order_items",
];

const quote = (identifier) => `"${String(identifier).replace(/"/g, '""')}"`;

function createPool(connectionString, label) {
  const useSsl = /sslmode=require|supabase/i.test(connectionString);
  return new Pool({
    connectionString,
    max: 1,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    application_name: `bayt-migration-${label}`,
  });
}

async function getColumns(pool, table) {
  const result = await pool.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position`,
    [table],
  );
  return result.rows.map((row) => row.column_name);
}

async function getCount(pool, table) {
  const result = await pool.query(`SELECT COUNT(*)::int AS count FROM public.${quote(table)}`);
  return Number(result.rows[0].count);
}

async function main() {
  const sourceUrl = process.env.SOURCE_DATABASE_URL;
  const targetUrl = process.env.TARGET_DATABASE_URL;

  if (!sourceUrl || !targetUrl) {
    throw new Error("Set SOURCE_DATABASE_URL and TARGET_DATABASE_URL in scripts/.env (see scripts/.env.example).");
  }

  const source = createPool(sourceUrl, "source");
  const target = createPool(targetUrl, "target");
  let copiedAnyTable = false;

  try {
    console.log("Starting PostgreSQL -> Supabase data copy (source is read-only).\n");

    for (const table of TABLES) {
      const sourceColumns = await getColumns(source, table);
      if (sourceColumns.length === 0) {
        console.log(`- ${table}: not present in source, skipping`);
        continue;
      }

      const targetColumns = await getColumns(target, table);
      if (targetColumns.length === 0) {
        throw new Error(`Target table public.${table} does not exist. Run backend/prisma/supabase/schema.sql in Supabase first.`);
      }

      const targetSet = new Set(targetColumns);
      const columns = sourceColumns.filter((column) => targetSet.has(column));
      if (columns.length === 0) {
        console.log(`- ${table}: no matching target columns, skipping`);
        continue;
      }

      const rowsResult = await source.query(
        `SELECT ${columns.map(quote).join(", ")} FROM public.${quote(table)}`,
      );
      const rows = rowsResult.rows;
      const before = await getCount(target, table);

      const client = await target.connect();
      try {
        await client.query("BEGIN");
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
        const insertSql =
          `INSERT INTO public.${quote(table)} (${columns.map(quote).join(", ")}) ` +
          `VALUES (${placeholders}) ON CONFLICT DO NOTHING`;

        for (const row of rows) {
          const values = columns.map((column) => row[column] ?? null);
          await client.query(insertSql, values);
        }
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }

      const after = await getCount(target, table);
      copiedAnyTable = true;
      console.log(`- ${table}: source ${rows.length} rows | target ${before} -> ${after} (+${after - before})`);
    }

    console.log(copiedAnyTable ? "\nData copy complete." : "\nNo tables were copied.");
    console.log("Next: run `npm run prisma:migrate:deploy` in backend/ to apply the Supabase auth/payment migration.");
  } finally {
    await source.end();
    await target.end();
  }
}

main().catch((error) => {
  console.error("\nMigration failed:", error && error.message ? error.message : error);
  process.exitCode = 1;
});
