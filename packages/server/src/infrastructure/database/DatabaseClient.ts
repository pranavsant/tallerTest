/**
 * DatabaseClient — thin wrapper around better-sqlite3.
 *
 * Responsible for opening/closing the connection and running migrations.
 * process.env is allowed here (infrastructure layer).
 */

import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

export class DatabaseClient {
  private db: Database.Database;

  constructor(dbPath: string) {
    // Ensure the directory exists
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(dbPath);
    // Enable WAL mode for better concurrent read performance
    this.db.pragma("journal_mode = WAL");
    this.db.pragma("foreign_keys = ON");
  }

  get connection(): Database.Database {
    return this.db;
  }

  close(): void {
    this.db.close();
  }
}
