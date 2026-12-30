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
