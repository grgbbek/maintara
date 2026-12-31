import { ActionResult } from '@/types/actions'
import z from 'zod'

/** Zod schema for validating post creation form input. */
export const postFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  content: z.string(),
  published: z.boolean(),
})

/** Inferred TypeScript type for {@link postCreateFormSchema}. */
export type PostFormType = z.infer<typeof postFormSchema>

/** Server action result carrying the post's numeric ID on success. */
export type PostActionResult = ActionResult<{ id: string }>

/** Post returned by both server actions and the TanStack Query hooks. */
export type PostWithAuthor = {
  id: string
  createdAt: Date | string
  updatedAt: Date | string
  title: string
  content: string
  published: boolean
  authorId: string
  author: {
    id: string
    name: string
    image: string | null
  }
}
