import { betterAuth } from "better-auth";
import Database from "better-sqlite3";
import { env } from "$env/dynamic/private";

// Create SQLite database instance (as per BetterAuth documentation)
const database = new Database("./auth.db");

export const auth = betterAuth({
  database, // Pass the database instance directly (not as config object)
  secret: env.BETTER_AUTH_SECRET || "fallback-secret-for-development-please-change-in-production",
  baseURL: env.BETTER_AUTH_URL || "http://localhost:5173",
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Disable for development
    minPasswordLength: 8,
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID || "",
      clientSecret: env.GITHUB_CLIENT_SECRET || "",
      enabled: !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID || "",
      clientSecret: env.GOOGLE_CLIENT_SECRET || "",
      enabled: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 24 hours
  },
});

export type Session = typeof auth.$Infer.Session;