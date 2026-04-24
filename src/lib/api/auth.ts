import type { SignUpFormValues } from '@/lib/validation/sign-up-schema'
import type { SignInFormValues } from '@/lib/validation/sign-in-schema'

type FastApiValidationError = {
  detail?: Array<{ msg?: string }>
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000'

type SignInResponse = {
  access_token?: string
  token?: string
  email?: string
  first_name?: string
  last_name?: string
  user?: {
    email?: string
    first_name?: string
    last_name?: string
  }
}

export async function signUp(payload: SignUpFormValues): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/sign-up`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    let message = 'Unable to create your account right now. Please try again.'

    try {
      const errorBody = (await response.json()) as FastApiValidationError
      const firstIssue = errorBody.detail?.[0]?.msg
      if (firstIssue) {
        message = firstIssue
      }
    } catch {
      // Keep the fallback message when response body is not JSON.
    }

    throw new Error(message)
  }
}

export async function signIn(payload: SignInFormValues): Promise<SignInResponse | null> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/sign-in`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    let message = 'Unable to sign in right now. Please try again.'

    try {
      const errorBody = (await response.json()) as FastApiValidationError
      const firstIssue = errorBody.detail?.[0]?.msg
      if (firstIssue) {
        message = firstIssue
      }
    } catch {
      // Keep the fallback message when response body is not JSON.
    }

    throw new Error(message)
  }

  try {
    return (await response.json()) as SignInResponse
  } catch {
    return null
  }
}
