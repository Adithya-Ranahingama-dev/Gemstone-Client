type FastApiValidationError = {
  detail?: Array<{ msg?: string }>;
};

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://127.0.0.1:8000";

export type AdminDashboardCounts = {
  totalUsers: number;
  totalPredictions: number;
  totalClassPredictions: number;
  totalPricePredictions: number;
};

export type AdminBreakdownPoint = {
  label: string;
  count: number;
};

export type AdminDailyPoint = {
  date: string;
  count: number;
};

export type AdminPriceDistributionSummary = {
  samplesWithPrice: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  p50Price: number;
  p90Price: number;
};

type AnalyticsQueryParams = {
  days?: number;
  limit?: number;
};

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

function toStringValue(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return null;
}

function readNumberByKeys(
  source: Record<string, unknown>,
  keys: string[],
): number | null {
  for (const key of keys) {
    const direct = toNumber(source[key]);
    if (direct !== null) {
      return direct;
    }
  }

  for (const value of Object.values(source)) {
    if (!isObjectRecord(value)) {
      continue;
    }

    for (const key of keys) {
      const nested = toNumber(value[key]);
      if (nested !== null) {
        return nested;
      }
    }
  }

  return null;
}

function readArrayByKeys(
  source: Record<string, unknown>,
  keys: string[],
): unknown[] {
  for (const key of keys) {
    const value = source[key];
    if (Array.isArray(value)) {
      return value;
    }
  }

  for (const value of Object.values(source)) {
    if (!isObjectRecord(value)) {
      continue;
    }

    for (const key of keys) {
      const nested = value[key];
      if (Array.isArray(nested)) {
        return nested;
      }
    }
  }

  return [];
}

function parseBreakdownPayload(payload: unknown): AdminBreakdownPoint[] {
  if (!isObjectRecord(payload)) {
    return [];
  }

  const list = readArrayByKeys(payload, [
    "rows",
    "gem_types",
    "breakdown",
    "distribution",
    "items",
    "data",
    "results",
    "series",
  ]);

  const pointsFromArray = list
    .map((item) => {
      if (!isObjectRecord(item)) {
        return null;
      }

      const label =
        toStringValue(item.gem_type) ??
        toStringValue(item.label) ??
        toStringValue(item.name) ??
        toStringValue(item.bucket) ??
        toStringValue(item.range);
      const count =
        toNumber(item.count) ??
        toNumber(item.total) ??
        toNumber(item.value) ??
        toNumber(item.predictions);

      if (!label || count === null) {
        return null;
      }

      return { label, count } satisfies AdminBreakdownPoint;
    })
    .filter((item): item is AdminBreakdownPoint => item !== null);

  if (pointsFromArray.length > 0) {
    return pointsFromArray;
  }

  return Object.entries(payload)
    .map(([key, value]) => {
      const count = toNumber(value);
      if (count === null) {
        return null;
      }

      return { label: key, count } satisfies AdminBreakdownPoint;
    })
    .filter((item): item is AdminBreakdownPoint => item !== null);
}

function parseDistributionMap(
  payload: unknown,
  mapKey: string,
): AdminBreakdownPoint[] {
  if (!isObjectRecord(payload)) {
    return [];
  }

  const mapValue = payload[mapKey];
  if (!isObjectRecord(mapValue)) {
    return [];
  }

  return Object.entries(mapValue)
    .map(([label, value]) => {
      const count = toNumber(value);
      if (count === null) {
        return null;
      }

      return { label, count } satisfies AdminBreakdownPoint;
    })
    .filter((item): item is AdminBreakdownPoint => item !== null);
}

function parsePriceDistributionSummary(
  payload: unknown,
): AdminPriceDistributionSummary {
  const source = isObjectRecord(payload) ? payload : {};

  return {
    samplesWithPrice:
      readNumberByKeys(source, ["samples_with_price", "samples", "count"]) ?? 0,
    minPrice: readNumberByKeys(source, ["min_price", "min"]) ?? 0,
    maxPrice: readNumberByKeys(source, ["max_price", "max"]) ?? 0,
    avgPrice:
      readNumberByKeys(source, ["avg_price", "average_price", "avg"]) ?? 0,
    p50Price:
      readNumberByKeys(source, ["p50_price", "median_price", "p50"]) ?? 0,
    p90Price: readNumberByKeys(source, ["p90_price", "p90"]) ?? 0,
  };
}

function parseDailyPayload(payload: unknown): AdminDailyPoint[] {
  if (!isObjectRecord(payload)) {
    return [];
  }

  const list = readArrayByKeys(payload, [
    "rows",
    "daily",
    "items",
    "data",
    "results",
    "series",
    "trend",
  ]);

  return list
    .map((item) => {
      if (!isObjectRecord(item)) {
        return null;
      }

      const date =
        toStringValue(item.date) ??
        toStringValue(item.day) ??
        toStringValue(item.label) ??
        toStringValue(item.bucket);
      const count =
        toNumber(item.count) ??
        toNumber(item.total) ??
        toNumber(item.value) ??
        toNumber(item.predictions);

      if (!date || count === null) {
        return null;
      }

      return { date, count } satisfies AdminDailyPoint;
    })
    .filter((item): item is AdminDailyPoint => item !== null);
}

async function fetchAdminAnalytics(
  path: string,
  params?: AnalyticsQueryParams,
): Promise<unknown> {
  const token = localStorage.getItem("auth_token");
  if (!token) {
    throw new Error("Please sign in as an admin to view dashboard analytics.");
  }

  const searchParams = new URLSearchParams();
  if (params?.days !== undefined) {
    searchParams.set("days", String(params.days));
  }
  if (params?.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const url = `${API_BASE_URL}${path}${
    searchParams.size > 0 ? `?${searchParams.toString()}` : ""
  }`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "You are not authorized to view admin dashboard analytics.",
      );
    }

    let message =
      "Unable to load dashboard analytics right now. Please try again.";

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

  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function getAdminDashboardCounts(): Promise<AdminDashboardCounts> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/dashboard/counts",
  );

  const source = isObjectRecord(payload) ? payload : {};
  const totalUsers =
    readNumberByKeys(source, [
      "total_users",
      "users_count",
      "user_count",
      "users",
    ]) ?? 0;
  const totalClassPredictions =
    readNumberByKeys(source, [
      "total_class_predictions",
      "class_predictions",
      "classification_predictions",
      "class_count",
    ]) ?? 0;
  const totalPricePredictions =
    readNumberByKeys(source, [
      "total_price_predictions",
      "price_predictions",
      "price_count",
    ]) ?? 0;
  const totalPredictions =
    readNumberByKeys(source, [
      "total_predictions",
      "predictions_count",
      "prediction_count",
      "predictions",
    ]) ?? totalClassPredictions + totalPricePredictions;

  return {
    totalUsers,
    totalPredictions,
    totalClassPredictions,
    totalPricePredictions,
  };
}

export async function getClassGemTypesAnalytics(
  params: AnalyticsQueryParams = {},
): Promise<AdminBreakdownPoint[]> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/class/gem-types",
    params,
  );
  return parseBreakdownPayload(payload);
}

export async function getPriceGemTypesAnalytics(
  params: AnalyticsQueryParams = {},
): Promise<AdminBreakdownPoint[]> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/price/gem-types",
    params,
  );
  return parseBreakdownPayload(payload);
}

export async function getClassConfidenceAnalytics(
  params: AnalyticsQueryParams = {},
): Promise<AdminBreakdownPoint[]> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/class/confidence",
    params,
  );
  return parseDistributionMap(payload, "distribution");
}

export async function getPriceDistributionAnalytics(
  params: AnalyticsQueryParams = {},
): Promise<AdminPriceDistributionSummary> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/price/distribution",
    params,
  );
  return parsePriceDistributionSummary(payload);
}

export async function getClassDailyAnalytics(
  params: AnalyticsQueryParams = {},
): Promise<AdminDailyPoint[]> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/class/daily",
    params,
  );
  return parseDailyPayload(payload);
}

export async function getPriceDailyAnalytics(
  params: AnalyticsQueryParams = {},
): Promise<AdminDailyPoint[]> {
  const payload = await fetchAdminAnalytics(
    "/api/v1/admin/analytics/price/daily",
    params,
  );
  return parseDailyPayload(payload);
}
