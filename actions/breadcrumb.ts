// actions/breadcrumb.ts
'use server'

import { getUser } from '@/actions/auth-actions'

// key = first URL segment. Add one line per module.
const resolvers: Record<string, (id: string) => Promise<string | undefined>> = {
  users: async id => {
    const result = await getUser(id)
    return result.success ? result.data?.user.name : undefined
  },
}

export async function getBreadcrumbTitle(section: string, id: string) {
  // Check the session and permissions here: server actions can be called directly
  if (!Object.hasOwn(resolvers, section)) return
  return resolvers[section](id)
}
