type FastApiValidationError = {
  detail?: Array<{ msg?: string }>;
};

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://127.0.0.1:8000";

export type PredictGemClassPayload = {
  file: File;
  topk: number;
};

export type PredictGemPricePayload = {
  payload: Record<string, unknown>;
};

export async function predictGemClass(
  payload: PredictGemClassPayload,
): Promise<Record<string, unknown>> {
  const formData = new FormData();
  formData.append("file", payload.file);

  const token = localStorage.getItem("auth_token");
  if (!token) {
    throw new Error("Please sign in to perform gem predictions.");
  }

  const headers: HeadersInit = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(
    `${API_BASE_URL}/api/v1/predict/class?topk=${payload.topk}`,
    {
      method: "POST",
      headers,
      body: formData,
    },
  );

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Please sign in to perform gem predictions.");
    }

    let message = "Unable to identify this gem right now. Please try again.";

    try {
      const errorBody = (await response.json()) as FastApiValidationError;
      const firstIssue = errorBody.detail?.[0]?.msg;
      if (firstIssue) {
        message = firstIssue;
      }
    } catch {
      // Keep fallback message when response body is not JSON.
    }

    throw new Error(message);
  }

  const result = (await response.json()) as Record<string, unknown>;
  return result;
}

export async function predictGemPrice(
  payload: PredictGemPricePayload,
): Promise<Record<string, unknown>> {
  const token = localStorage.getItem("auth_token");
  if (!token) {
    throw new Error("Please sign in to perform price predictions.");
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/predict/price`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Please sign in to perform price predictions.");
    }

    let message = "Unable to estimate gem price right now. Please try again.";

    try {
      const errorBody = (await response.json()) as FastApiValidationError;
      const firstIssue = errorBody.detail?.[0]?.msg;
      if (firstIssue) {
        message = firstIssue;
      }
    } catch {
      // Keep fallback message when response body is not JSON.
    }

    throw new Error(message);
  }

  const result = (await response.json()) as Record<string, unknown>;
  return result;
}
