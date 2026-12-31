import { schema, type SchemaType } from '@/zenstack/schema'
import type { ClientContract } from '@zenstackhq/orm'
import { ZenStackClient } from '@zenstackhq/orm'
import { PostgresDialect } from '@zenstackhq/orm/dialects/postgres'
import { PolicyPlugin } from '@zenstackhq/plugin-policy'
import { Pool } from 'pg'

/** Unrestricted client used by Better Auth's adapter. */
export const db = new ZenStackClient(schema, {
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: process.env.DATABASE_URL,
    }),
  }),
})

/** Policy-enforced client for API endpoints and user-facing queries. */
export const policyDb = db.$use(new PolicyPlugin())

export type DbClient = ClientContract<SchemaType>
