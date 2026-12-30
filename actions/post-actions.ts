'use server'

import { db } from '@/lib/db'
import { getSession } from '@/lib/session'
import { ActionResult } from '@/types/actions'
import { PostActionResult, postFormSchema, PostFormType } from '@/types/post'
import { ORMError, type ORMErrorReason } from '@zenstackhq/orm'
import { revalidatePath } from 'next/cache'

async function queryPostsWithAuthor() {
  return await db.post.findMany({
    // where: { published: true },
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

export async function getPosts(): Promise<
  ActionResult<PostWithAuthor[], ORMErrorReason>
> {
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'You need to log in to get posts' }
  }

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

export const getPost = async (id: string) => {
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'You need to log in to get post' }
  }

  try {
    const post = await db.post.findFirst({
      where: {
        id,
        OR: [{ published: true }, { authorId: session.user.id }],
      },
      include: {
        author: {
          select: { id: true, name: true, image: true },
        },
      },
    })

    if (!post) {
      return { success: false, error: 'Post not found' }
    }

    return { success: true, data: post }
  } catch (error) {
    if (error instanceof ORMError) {
      return { success: false, error: error.message, code: error.reason }
    }
    throw error
  }
}

/**
 * Create Post Action
 * @param values PostCreateFormType
 * @returns Promise<ActionResult>
 */
export const createPost = async (
  values: PostFormType,
): Promise<PostActionResult> => {
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'You need to log in to create a post' }
  }

  const parsed = postFormSchema.safeParse(values)
  if (!parsed.success) {
    return { success: false, error: 'Please check the form and try again.' }
  }

  const { title, content, published } = parsed.data

  try {
    const post = await db.post.create({
      data: {
        title,
        content: content.trim(),
        published,
        authorId: session.user.id,
      },
    })

    revalidatePath('/posts')
    return { success: true, message: 'Post created.', data: { id: post.id } }
  } catch (error) {
    console.error(error)
    return { success: false, error: 'Could not save the post.' }
  }
}

/**
 * Update Post Action
 * Validates input and updates an existing post owned by the current user,
 * then revalidates the posts list and detail pages.
 * @param id String representation of the positive integer post ID
 * @param values Validated post form fields ({@link PostFormType})
 * @returns Promise resolving to a {@link PostActionResult} with the updated post ID on success
 */
export const updatePost = async (id: string, values: PostFormType) => {
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'You need to log in to create a post' }
  }

  const parsed = postFormSchema.safeParse(values)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please check the form and try again.',
    }
  }

  const { title, content, published } = parsed.data

  try {
    const post = await db.post.update({
      where: { id },
      data: {
        title,
        content: content.trim(),
        published,
      },
    })

    revalidatePath('/posts')
    revalidatePath(`/posts/${id}`)
    return { success: true, message: 'Post created.', data: { id: post.id } }
  } catch (error) {
    console.error('updatePost failed', error)
    return { success: false, error: 'Could not save the post' }
  }
}

/**
 *
 * @param id string
 * @returns
 */
export async function deletePost(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession()
  if (!session) {
    return { success: false, error: 'You need to log in to get posts' }
  }

  try {
    const post = await db.post.delete({ where: { id } })

    if (!post) {
      return { success: false, error: 'Post not found or you cannot delete it' }
    }

    revalidatePath('/posts')
    return {
      success: true,
      message: 'Post deleted successfully.',
      data: { id },
    }
  } catch (error) {
    console.log('🚀 ~ post-actions.ts:52 ~ deletePost ~ error:', error)
    return { success: false, error: 'Could not delete the post.' }
  }
}

export async function deletePosts(ids: string[]) {
  const session = await getSession()
  if (!session) return { success: false as const, error: 'Please sign in' }

  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > 500 ||
    !ids.every(id => typeof id === 'string')
  ) {
    return { success: false as const, error: 'Invalid selection' }
  }

  try {
    // Bound to this user, so your ZModel access policies apply
    const userDb = db.$setAuth(session.user)

    const { count } = await userDb.post.deleteMany({
      where: { id: { in: ids }, authorId: session.user.id },
    })

    revalidatePath('/posts')
    return { success: true as const, deleted: count }
  } catch {
    return { success: false as const, error: 'Failed to delete posts' }
  }
}
