'use client'

import { schema as schemaLite } from '@/zenstack/schema-lite'
import { useClientQueries } from '@zenstackhq/tanstack-query/react'

/**
 * Typed TanStack Query hooks generated from the lite schema so no access
 * policies are shipped to the browser.
 *
 * If server-side client slicing/omission is added later, type the server client
 * from `schema-lite` and pass it as `useClientQueries<MyDbClient>(schemaLite)`.
 */
export function useZenstack() {
  return useClientQueries(schemaLite)
}
