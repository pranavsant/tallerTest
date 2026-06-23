/**
 * env.ts — reads and validates environment variables.
 *
 * All process.env access in the server is centralised here.
 * process.env is ONLY allowed in infrastructure layer.
 */

import dotenv from "dotenv";

dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  nodeEnv: requireEnv("NODE_ENV", "development"),
  port: parseInt(requireEnv("PORT", "3001"), 10),
  host: requireEnv("HOST", "localhost"),
  databasePath: requireEnv("DATABASE_PATH", "./data/calendar.db"),
  corsOrigins: requireEnv("CORS_ORIGINS", "http://localhost:5173")
    .split(",")
    .map((s) => s.trim()),
  logLevel: requireEnv("LOG_LEVEL", "dev"),
  isDevelopment(): boolean {
    return this.nodeEnv === "development";
  },
  isProduction(): boolean {
    return this.nodeEnv === "production";
  },
} as const;
