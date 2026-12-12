import { defineConfig, env } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // production: env disediakan platform
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
