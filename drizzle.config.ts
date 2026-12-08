import { defineConfig } from "drizzle-kit";

// Load .env without a dotenv library (needs Node 20.12+)
process.loadEnvFile();

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/modules/**/*.schema.ts",
  out: "./migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  strict: true,
  verbose: true,
});