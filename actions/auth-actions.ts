'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { ActionResult } from '@/types/actions'
import { User } from '@/zenstack/models'
import { isAPIError } from 'better-auth/api'
import { headers } from 'next/headers'

/**
 * Handle Better Auth Errors
 * @param error unknown
 * @returns string
 */
function getErrorMessage(error: unknown): string {
  if (isAPIError(error)) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}

/**
 * Get a user by id (needs permission to read users)
 * @param id string
 * @returns Promise<ActionResult<{ user: User }>>
 */
export const getUser = async (
  id: string,
): Promise<ActionResult<{ user: User }>> => {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return { success: false, error: 'You are not signed in.' }
    }

    const user = await db
      .$setAuth(session.user)
      .user.findUnique({ where: { id } })
    if (!user) {
      return { success: false, error: 'User not found.' }
    }

    return {
      success: true,
      message: 'User fetched successfully.',
      data: { user },
    }
  } catch (error) {
    return {
      success: false,
      error: getErrorMessage(error),
    }
  }
}

/**
 * Sign in with email and password
 * @param email string
 * @param password string
 * @returns Promise<AuthResult>
 */
export const signIn = async (
  email: string,
  password: string,
): Promise<ActionResult<{ user: User }>> => {
  try {
    const response = await auth.api.signInEmail({
      body: {
        email,
        password,
        callbackURL: '/dashboard',
      },
      headers: await headers(),
    })

    const user: User = {
      ...response.user,
      image: response.user.image ?? null,
    }

    return {
      success: true,
      message: 'Successfully signed in!',
      data: { user },
    }
  } catch (error) {
    return {
      success: false,
      error: getErrorMessage(error),
    }
  }
}

/**
 * Sign in with email and password
 * @param name string
 * @param email string
 * @param password string
 * @returns Promise<AuthResult>
 */
export const signUp = async (
  name: string,
  email: string,
  password: string,
): Promise<ActionResult<{ user: User }>> => {
  try {
    const response = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        callbackURL: '/dashboard',
      },
      headers: await headers(),
    })

    const user: User = {
      ...response.user,
      image: response.user.image ?? null,
    }

    return {
      success: true,
      message: 'Your account has been created successfully!',
      data: { user },
    }
  } catch (error) {
    return {
      success: false,
      error: getErrorMessage(error),
    }
  }
}

/**
 * Sign out
 */
export const signOut = async (): Promise<void> => {
  await auth.api.signOut({
    headers: await headers(),
  })
}
