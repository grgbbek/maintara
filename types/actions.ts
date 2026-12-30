/**
 * Standard authentication action response
 */
export type ActionResult<T = undefined, C = string> =
  | ({
      success: true
      message?: string
      error?: never
      code?: never
    } & ([T] extends [undefined] ? { data?: never } : { data: T }))
  | {
      success: false
      error: string
      code?: C
      message?: never
      data?: never
    }
