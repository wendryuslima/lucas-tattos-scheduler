import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { Pool } from "pg"

const globalForAuth = globalThis as typeof globalThis & { authPool?: Pool }

export const pool =
  globalForAuth.authPool ??
  new Pool({ connectionString: process.env.DATABASE_URL })

if (process.env.NODE_ENV !== "production") {
  globalForAuth.authPool = pool
}

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.NEXTAUTH_URL,
  secret: process.env.NEXT_AUTH_SECRET,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [nextCookies()],
})
