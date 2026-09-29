import { defineConfig } from "prisma/config";

// Prisma 7 no carga .env por sí solo; Node 22+ incluye un lector nativo.
try {
  process.loadEnvFile();
} catch {
  // Sin .env: se usan las variables del entorno (CI, hosting...).
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Opcional para `prisma generate`; obligatoria para migrate, seed y studio.
    url: process.env.DATABASE_URL,
  },
});
