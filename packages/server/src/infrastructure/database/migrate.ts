/**
 * migrate.ts — runs all SQL migration files in order.
 *
 * Usage:  npx ts-node src/infrastructure/database/migrate.ts
 *
 * Can also be called programmatically at server startup.
 */

import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

export function runMigrations(db: Database.Database): void {
  const migrationsDir = path.join(__dirname, "migrations");

  // Create migrations tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      filename  TEXT    NOT NULL UNIQUE,
      appliedAt TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = db
    .prepare<[], { filename: string }>("SELECT filename FROM _migrations ORDER BY id")
    .all()
    .map((r) => r.filename);

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const insertMigration = db.prepare(
    "INSERT INTO _migrations (filename) VALUES (?)"
  );

  const runAll = db.transaction(() => {
    for (const file of files) {
      if (applied.includes(file)) {
        continue;
      }
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");
      db.exec(sql);
      insertMigration.run(file);
      console.warn(`[migrate] applied: ${file}`);
    }
  });

  runAll();
}

// Allow running directly: ts-node migrate.ts
if (require.main === module) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  require("dotenv").config();
  const dbPath = process.env["DATABASE_PATH"] ?? "./data/calendar.db";
  const db = new Database(dbPath);
  runMigrations(db);
  db.close();
  console.warn("[migrate] All migrations applied.");
}
