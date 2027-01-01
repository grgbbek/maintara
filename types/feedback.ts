import { SchemaType } from '@/zenstack/schema'
import { ModelResult } from '@zenstackhq/orm'
import z from 'zod'

export type FeedbackWithPoc = ModelResult<
  SchemaType,
  'Feedback',
  { include: { poc: true } }
>

export type FeedbackWithPocSummary = ModelResult<
  SchemaType,
  'Feedback',
  {
    include: {
      poc: {
        select: { id: true; name: true }
      }
    }
  }
>

export const feedbackFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(256),
  description: z.string().trim().min(1, 'Description is required'),
  type: z.enum(['BUG', 'FEATURE', 'GENERAL', 'OTHER']),
  status: z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED']),
})
export type FeedbackFormType = z.infer<typeof feedbackFormSchema>
