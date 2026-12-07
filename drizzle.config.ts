import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  // The database is shared with other apps: touch only the lontu schema.
  schemaFilter: ["fokab"],
  migrations: { schema: "drizzle", table: "fokab_migrations" },
  dbCredentials: { url: process.env.DATABASE_URL! },
});
