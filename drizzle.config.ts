import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { databaseUrls } from "./src/lib/deploy-env";

const { DATABASE_URL, DIRECT_URL } = databaseUrls(process.env);

export default defineConfig({
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Migration'lar session pooler üzerinden çalışır (transaction pooler DDL için uygun değil).
  dbCredentials: { url: DIRECT_URL || DATABASE_URL || "" },
  strict: true,
  verbose: true,
});
