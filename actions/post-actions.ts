'use server'

import { db } from '@/lib/db'
import { ORMError } from '@zenstackhq/orm'

async function queryPostsWithAuthor() {
  return await db.post.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    include: {
      author: {
        select: { id: true, name: true, image: true },
      },
    },
  })
}

export type PostWithAuthor = Awaited<
  ReturnType<typeof queryPostsWithAuthor>
>[number]

export async function getPosts() {
  try {
    const posts = await queryPostsWithAuthor()
    return { success: true, data: posts }
  } catch (error) {
    if (error instanceof ORMError) {
      return { success: false, error: error.message, code: error.reason }
    }
    throw error
  }
}
