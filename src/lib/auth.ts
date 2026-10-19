import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { admin as adminPlugin } from 'better-auth/plugins'
import * as schema from '@/db/schema'
import { db } from '@/db/index'
import { ac, admin as adminRole, student, user } from '@/lib/permissions'

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET
const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  throw new Error('Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET')
}
if (!BETTER_AUTH_URL) {
  throw new Error('Missing BETTER_AUTH_URL')
}

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['google'],
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    },
  },

  baseURL: BETTER_AUTH_URL,

  socialProviders: {
    google: {
      prompt: 'select_account',
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
    },
  },

  plugins: [
    adminPlugin({
      defaultRole: 'student',
      ac,
      roles: {
        user,
        student,
        admin: adminRole,
      },
    }),
    tanstackStartCookies(),
  ],

  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      ...schema,
    },
  }),
})
