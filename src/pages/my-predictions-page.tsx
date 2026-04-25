import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import {
  getUserPredictions,
  type UserPredictionRecord,
  type UserPredictionType,
} from "@/lib/api/user";

type FilterType = "all" | UserPredictionType;

const PAGE_SIZE = 10;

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

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDecimal(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value);
}

function toFriendlyText(value: unknown): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : "N/A";
  }

  const numeric = toNumber(value);
  if (numeric !== null) {
    return formatDecimal(numeric);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return "N/A";
}

function renderFieldRow(label: string, value: string) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border/60 py-2 last:border-b-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-right">{value}</p>
    </div>
  );
}

function readGemType(resultPayload: Record<string, unknown>): string | null {
  const gemType = resultPayload.gem_type;
  return typeof gemType === "string" ? gemType : null;
}

function readConfidence(resultPayload: Record<string, unknown>): number | null {
  const rawConfidence =
    resultPayload.confidence ??
    resultPayload.score ??
    resultPayload.probability;
  const numeric = toNumber(rawConfidence);
  if (numeric === null) {
    return null;
  }

  return numeric <= 1 ? numeric * 100 : numeric;
}

function readPredictedPrice(
  resultPayload: Record<string, unknown>,
): number | null {
  const rawPrice =
    resultPayload.predicted_price ??
    resultPayload.estimated_price ??
    resultPayload.price;
  return toNumber(rawPrice);
}

function readPerCaratPrice(
  resultPayload: Record<string, unknown>,
): number | null {
  const rawPrice =
    resultPayload.predicted_per_carat_price ??
    resultPayload.per_carat_price ??
    resultPayload.price_per_carat;
  return toNumber(rawPrice);
}

export function MyPredictionsPage() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [predictions, setPredictions] = useState<UserPredictionRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasPreviousPage = offset > 0;
  const hasNextPage = offset + PAGE_SIZE < total;

  useEffect(() => {
    let isActive = true;

    const loadPredictions = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await getUserPredictions({
          predictionType: filter === "all" ? undefined : filter,
          limit: PAGE_SIZE,
          offset,
        });

        if (!isActive) {
          return;
        }

        setPredictions(
          Array.isArray(response.predictions) ? response.predictions : [],
        );
        setTotal(response.pagination?.total ?? 0);
      } catch (error) {
        if (!isActive) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load prediction history right now. Please try again.";
        setErrorMessage(message);
        toast.error(message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadPredictions();

    return () => {
      isActive = false;
    };
  }, [filter, offset]);

  const headingDescription = useMemo(() => {
    if (filter === "class") {
      return "Showing your gem identification predictions.";
    }

    if (filter === "price") {
      return "Showing your gemstone price prediction history.";
    }

    return "Showing both gem identification and price predictions.";
  }, [filter]);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <section className="w-full space-y-6">
        <Card className="overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-background to-background">
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/80">
                Account
              </p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                My Predictions
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                View your previous model runs and inspect both request inputs
                and model output.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-3">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => {
                  setFilter("all");
                  setOffset(0);
                }}
              >
                All
              </Button>
              <Button
                type="button"
                variant={filter === "class" ? "default" : "outline"}
                onClick={() => {
                  setFilter("class");
                  setOffset(0);
                }}
              >
                Class
              </Button>
              <Button
                type="button"
                variant={filter === "price" ? "default" : "outline"}
                onClick={() => {
                  setFilter("price");
                  setOffset(0);
                }}
              >
                Price
              </Button>
            </div>
            <CardDescription>{headingDescription}</CardDescription>
          </CardHeader>
        </Card>

        {isLoading && (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Loading your prediction history...
            </CardContent>
          </Card>
        )}

        {!isLoading && errorMessage && (
          <Card>
            <CardContent className="space-y-4 p-6">
              <p className="text-sm text-destructive">{errorMessage}</p>
              <Button
                type="button"
                onClick={() => setOffset((current) => current)}
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {!isLoading && !errorMessage && predictions.length === 0 && (
          <Card>
            <CardContent className="space-y-2 p-6 text-sm text-muted-foreground">
              <p>No predictions found for this filter yet.</p>
              <p>
                Start from{" "}
                <Link
                  to="/identify-gems"
                  className="text-primary hover:underline"
                >
                  Identify Gems
                </Link>{" "}
                or{" "}
                <Link
                  to="/price-predictions"
                  className="text-primary hover:underline"
                >
                  Price Predictor
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !errorMessage && predictions.length > 0 && (
          <div className="space-y-4">
            {predictions.map((prediction) => {
              const requestPayload = prediction.request_payload;
              const resultPayload = prediction.result_payload;
              const gemType = readGemType(resultPayload);
              const confidence = readConfidence(resultPayload);
              const predictedPrice = readPredictedPrice(resultPayload);
              const perCaratPrice = readPerCaratPrice(resultPayload);
              const filename = toFriendlyText(requestPayload.filename);
              const topk = toFriendlyText(requestPayload.topk);
              const inputGemType = toFriendlyText(requestPayload.gem_type);
              const color = toFriendlyText(requestPayload.color);
              const clarity = toFriendlyText(requestPayload.clarity);
              const origin = toFriendlyText(requestPayload.origin);
              const lengthMm = toNumber(requestPayload.length_mm);
              const widthMm = toNumber(requestPayload.width_mm);
              const heightMm = toNumber(requestPayload.height_mm);
              const weightCt = toNumber(requestPayload.weight_ct);
              const shape = toFriendlyText(requestPayload.shape);
              const enhancements = toFriendlyText(requestPayload.enhancements);
              const isHeightMissing =
                typeof requestPayload.is_height_missing === "boolean"
                  ? requestPayload.is_height_missing
                  : null;

              return (
                <Card key={prediction.id}>
                  <CardHeader className="gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg">
                        #{prediction.id}{" "}
                        {prediction.prediction_type === "price"
                          ? "Price Prediction"
                          : "Gem Classification"}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(prediction.created_at)}
                      </p>
                    </div>
                    {prediction.prediction_type === "class" && (
                      <CardDescription>
                        Result: {gemType ?? "Unknown"}
                        {confidence !== null
                          ? ` (${confidence.toFixed(2)}%)`
                          : ""}
                      </CardDescription>
                    )}
                    {prediction.prediction_type === "price" && (
                      <CardDescription>
                        Result:{" "}
                        {predictedPrice !== null
                          ? formatUsd(predictedPrice)
                          : "N/A"}
                        {perCaratPrice !== null
                          ? ` (${formatUsd(perCaratPrice)} per carat)`
                          : ""}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {prediction.prediction_type === "class" && (
                      <div className="rounded-md border bg-muted/20 px-4 py-3">
                        <h3 className="text-sm font-semibold">Input Details</h3>
                        <div className="mt-2">
                          {renderFieldRow("Uploaded image", filename)}
                          {renderFieldRow("Top matches requested", topk)}
                        </div>
                      </div>
                    )}

                    {prediction.prediction_type === "price" && (
                      <div className="rounded-md border bg-muted/20 px-4 py-3">
                        <h3 className="text-sm font-semibold">Input Details</h3>
                        <div className="mt-2">
                          {renderFieldRow("Gem type", inputGemType)}
                          {renderFieldRow("Color", color)}
                          {renderFieldRow("Clarity", clarity)}
                          {renderFieldRow("Origin", origin)}
                          {renderFieldRow(
                            "Length",
                            lengthMm !== null
                              ? `${formatDecimal(lengthMm)} mm`
                              : "N/A",
                          )}
                          {renderFieldRow(
                            "Width",
                            widthMm !== null
                              ? `${formatDecimal(widthMm)} mm`
                              : "N/A",
                          )}
                          {renderFieldRow(
                            "Height",
                            isHeightMissing
                              ? "Unavailable"
                              : heightMm !== null
                                ? `${formatDecimal(heightMm)} mm`
                                : "N/A",
                          )}
                          {renderFieldRow(
                            "Weight",
                            weightCt !== null
                              ? `${formatDecimal(weightCt)} ct`
                              : "N/A",
                          )}
                          {renderFieldRow("Shape", shape)}
                          {renderFieldRow("Enhancements", enhancements)}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}

            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-6">
                <p className="text-sm text-muted-foreground">
                  Showing {Math.min(total, offset + 1)}-
                  {Math.min(total, offset + predictions.length)} of {total}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!hasPreviousPage}
                    onClick={() => {
                      setOffset((current) => Math.max(0, current - PAGE_SIZE));
                    }}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!hasNextPage}
                    onClick={() => {
                      setOffset((current) => current + PAGE_SIZE);
                    }}
                  >
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </main>
  );
}
