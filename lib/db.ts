import { schema } from '@/zenstack/schema'
import { ZenStackClient } from '@zenstackhq/orm'
import { PostgresDialect } from '@zenstackhq/orm/dialects/postgres'
import { Pool } from 'pg'

export const db = new ZenStackClient(schema, {
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: process.env.DATABASE_URL,
    }),
  }),
})

import type { SchemaType } from '@/zenstack/schema'
import type { ClientContract } from '@zenstackhq/orm'

export type DbClient = ClientContract<SchemaType>
