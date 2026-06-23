import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: "src",
  testMatch: ["**/*.test.ts", "**/*.spec.ts"],
  moduleNameMapper: {
    "^@domain/(.*)$": "<rootDir>/domain/$1",
    "^@application/(.*)$": "<rootDir>/application/$1",
    "^@infrastructure/(.*)$": "<rootDir>/infrastructure/$1",
    "^@interfaces/(.*)$": "<rootDir>/interfaces/$1",
  },
  collectCoverageFrom: [
    "**/*.ts",
    "!**/index.ts",
    "!**/*.d.ts",
    "!**/migrations/**",
  ],
  coverageDirectory: "../coverage",
  coverageReporters: ["text", "lcov", "clover"],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};

export default config;
