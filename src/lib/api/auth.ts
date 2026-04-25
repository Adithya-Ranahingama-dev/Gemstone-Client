import type { SignUpFormValues } from "@/lib/validation/sign-up-schema";
import type { SignInFormValues } from "@/lib/validation/sign-in-schema";

type FastApiValidationError = {
  detail?: Array<{ msg?: string }>;
};

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://127.0.0.1:8000";

type SignInResponse = {
  access_token?: string;
  token?: string;
  role?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  user?: {
    role?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
  };
};

export type MeResponse = {
  role?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  user?: {
    role?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
  };
};

export function clearStoredAuth(): void {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_role");
  localStorage.removeItem("auth_email");
  localStorage.removeItem("auth_first_name");
  localStorage.removeItem("auth_last_name");
}

export function persistUserProfile(profile: MeResponse): void {
  const resolvedRole = profile.role ?? profile.user?.role;
  const resolvedEmail = profile.email ?? profile.user?.email;
  const resolvedFirstName = profile.first_name ?? profile.user?.first_name;
  const resolvedLastName = profile.last_name ?? profile.user?.last_name;

  if (resolvedRole) {
    localStorage.setItem("auth_role", resolvedRole);
  } else {
    localStorage.removeItem("auth_role");
  }

  if (resolvedEmail) {
    localStorage.setItem("auth_email", resolvedEmail);
  } else {
    localStorage.removeItem("auth_email");
  }

  if (resolvedFirstName) {
    localStorage.setItem("auth_first_name", resolvedFirstName);
  } else {
    localStorage.removeItem("auth_first_name");
  }

  if (resolvedLastName) {
    localStorage.setItem("auth_last_name", resolvedLastName);
  } else {
    localStorage.removeItem("auth_last_name");
  }
}

export async function signUp(payload: SignUpFormValues): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/sign-up`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "Unable to create your account right now. Please try again.";

    try {
      const errorBody = (await response.json()) as FastApiValidationError;
      const firstIssue = errorBody.detail?.[0]?.msg;
      if (firstIssue) {
        message = firstIssue;
      }
    } catch {
      // Keep the fallback message when response body is not JSON.
    }

    throw new Error(message);
  }
}

export async function signIn(
  payload: SignInFormValues,
): Promise<SignInResponse | null> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/sign-in`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "Unable to sign in right now. Please try again.";

    try {
      const errorBody = (await response.json()) as FastApiValidationError;
      const firstIssue = errorBody.detail?.[0]?.msg;
      if (firstIssue) {
        message = firstIssue;
      }
    } catch {
      // Keep the fallback message when response body is not JSON.
    }

    throw new Error(message);
  }

  try {
    return (await response.json()) as SignInResponse;
  } catch {
    return null;
  }
}

export async function getMe(token: string): Promise<MeResponse | null> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    let message = "Unable to validate your session. Please sign in again.";

    try {
      const errorBody = (await response.json()) as FastApiValidationError;
      const firstIssue = errorBody.detail?.[0]?.msg;
      if (firstIssue) {
        message = firstIssue;
      }
    } catch {
      // Keep the fallback message when response body is not JSON.
    }

    throw new Error(message);
  }

  try {
    return (await response.json()) as MeResponse;
  } catch {
    return null;
  }
}
