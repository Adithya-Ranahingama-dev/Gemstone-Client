type FastApiValidationError = {
  detail?: Array<{ msg?: string }>;
};

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://127.0.0.1:8000";

export type UserPredictionType = "class" | "price";

export type UserPredictionRecord = {
  id: number;
  prediction_type: UserPredictionType | string;
  request_payload: Record<string, unknown>;
  result_payload: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type UserPredictionsResponse = {
  predictions: UserPredictionRecord[];
  pagination?: {
    total?: number;
    limit?: number;
    offset?: number;
  };
};

export type GetUserPredictionsParams = {
  predictionType?: UserPredictionType;
  limit?: number;
  offset?: number;
};

export async function getUserPredictions(
  params: GetUserPredictionsParams = {},
): Promise<UserPredictionsResponse> {
  const token = localStorage.getItem("auth_token");
  if (!token) {
    throw new Error("Please sign in to view your prediction history.");
  }

  const searchParams = new URLSearchParams();
  if (params.predictionType) {
    searchParams.set("prediction_type", params.predictionType);
  }
  searchParams.set("limit", String(params.limit ?? 10));
  searchParams.set("offset", String(params.offset ?? 0));

  const response = await fetch(
    `${API_BASE_URL}/api/v1/user/predictions?${searchParams.toString()}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Please sign in to view your prediction history.");
    }

    let message =
      "Unable to load prediction history right now. Please try again.";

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

  return (await response.json()) as UserPredictionsResponse;
}
