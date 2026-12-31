import { auth } from '@/lib/auth'
import { policyDb } from '@/lib/db'
import { schema } from '@/zenstack/schema'
import { RPCApiHandler } from '@zenstackhq/server/api'
import { NextRequestHandler } from '@zenstackhq/server/next'
import type { NextRequest } from 'next/server'

async function getClient(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers })

  // Policy-enforced client: anonymous requests have no auth context,
  // signed-in requests are bound to the current user.
  return session ? policyDb.$setAuth(session.user) : policyDb
}

const handler = NextRequestHandler({
  apiHandler: new RPCApiHandler({ schema }),
  getClient,
  useAppDir: true,
})

export {
  handler as DELETE,
  handler as GET,
  handler as PATCH,
  handler as POST,
  handler as PUT,
}
