import { SchemaType } from '@/zenstack/schema'
import { ModelResult } from '@zenstackhq/orm'
import z from 'zod'

export type User = ModelResult<SchemaType, 'User'>

export const loginFormSchema = z.object({
  email: z.email().min(1, 'Email is required.'),
  password: z.string().min(8),
})
export type LoginFormType = z.infer<typeof loginFormSchema>

export const registerFormSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.email().min(1, 'Email is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
})
export type RegisterFormType = z.infer<typeof registerFormSchema>
