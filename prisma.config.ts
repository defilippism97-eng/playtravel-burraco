import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
    // solo per `prisma migrate diff` in locale (vedi README); assente in
    // produzione, dove si usa solo `migrate deploy` e non serve.
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL,
  },
});
