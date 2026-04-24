import type { SignUpFormValues } from '@/lib/validation/sign-up-schema'

type FastApiValidationError = {
  detail?: Array<{ msg?: string }>
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000'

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
