import { type FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from "@/components/ui";
import { predictGemClass } from "@/lib/api/prediction";
import {
  type IdentifyGemsFormValues,
  identifyGemsSchema,
} from "@/lib/validation/identify-gems-schema";
import { Link, useNavigate } from "react-router-dom";

type RankedPrediction = {
  label: string;
  confidence: number | null;
};

function toConfidencePercent(value: unknown): number | null {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return null;
  }

  if (value <= 1) {
    return Math.max(0, Math.min(100, value * 100));
  }

  return Math.max(0, Math.min(100, value));
}

function toProgressWidth(confidence: number | null): string {
  if (confidence === null) {
    return "0%";
  }

  return `${Math.max(0, Math.min(100, confidence))}%`;
}

function extractPrimaryPrediction(
  result: Record<string, unknown>,
): RankedPrediction | null {
  const labelKeys = [
    "predicted_class",
    "class_name",
    "prediction",
    "label",
    "gem_type",
  ];
  const confidenceKeys = ["confidence", "score", "probability"];

  const firstLabelKey = labelKeys.find(
    (key) => typeof result[key] === "string",
  );
  const label = firstLabelKey ? (result[firstLabelKey] as string) : null;

  const firstConfidenceKey = confidenceKeys.find(
    (key) => typeof result[key] === "number",
  );
  const confidence = firstConfidenceKey
    ? toConfidencePercent(result[firstConfidenceKey])
    : null;

  if (!label) {
    return null;
  }

  return { label, confidence };
}

function extractRankedPredictions(
  result: Record<string, unknown>,
): RankedPrediction[] {
  const possibleLists = ["topk", "top_k", "predictions", "classes"];

  for (const key of possibleLists) {
    const value = result[key];
    if (!Array.isArray(value)) {
      continue;
    }

    const parsed = value
      .map((item) => {
        if (typeof item !== "object" || item === null) {
          return null;
        }

        const row = item as Record<string, unknown>;
        const rawLabel =
          row.class_name ?? row.class ?? row.label ?? row.name ?? row.gem_type;
        const label = typeof rawLabel === "string" ? rawLabel : null;
        if (!label) {
          return null;
        }

        const rawConfidence = row.confidence ?? row.score ?? row.probability;
        const confidence = toConfidencePercent(rawConfidence);
        return { label, confidence };
      })
      .filter((entry): entry is RankedPrediction => entry !== null);

    if (parsed.length > 0) {
      return parsed;
    }
  }

  return [];
}

export function IdentifyGemsPage() {
  type IdentifyGemsFormErrors = Partial<
    Record<keyof IdentifyGemsFormValues, string>
  >;

  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [topk, setTopk] = useState<number>(5);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [formErrors, setFormErrors] = useState<IdentifyGemsFormErrors>({});
  const isAuthenticated = Boolean(localStorage.getItem("auth_token"));

  const previewUrl = useMemo(() => {
    if (!file) {
      return null;
    }

    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const primaryPrediction = useMemo(() => {
    if (!result) {
      return null;
    }

    return extractPrimaryPrediction(result);
  }, [result]);

  const rankedPredictions = useMemo(() => {
    if (!result) {
      return [];
    }

    return extractRankedPredictions(result);
  }, [result]);

  const allPredictions = useMemo(() => {
    if (rankedPredictions.length > 0) {
      const sorted = [...rankedPredictions].sort((a, b) => {
        if (a.confidence === null && b.confidence === null) {
          return 0;
        }

        if (a.confidence === null) {
          return 1;
        }

        if (b.confidence === null) {
          return -1;
        }

        return b.confidence - a.confidence;
      });

      return sorted;
    }

    return primaryPrediction ? [primaryPrediction] : [];
  }, [primaryPrediction, rankedPredictions]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!localStorage.getItem("auth_token")) {
      toast.error("Please sign in to perform gem predictions.");
      return;
    }

    const parsed = identifyGemsSchema.safeParse({ file, topk });
    if (!parsed.success) {
      const nextErrors: IdentifyGemsFormErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field !== "string") {
          continue;
        }

        const typedField = field as keyof IdentifyGemsFormValues;
        if (!nextErrors[typedField]) {
          nextErrors[typedField] = issue.message;
        }
      }

      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});

    setIsSubmitting(true);

    try {
      const response = await predictGemClass(parsed.data);
      setResult(response);
      toast.success("Gem identified successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearForm = () => {
    setFile(null);
    setTopk(5);
    setResult(null);
    setFormErrors({});
    setFileInputKey((prev) => prev + 1);
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <section className="w-full space-y-6">
        <Card className="overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-background to-background">
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/80">
                Gemstone Vision
              </p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Identify Gems
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                Upload your gemstone image, run the model, and compare likely
                classes in a ranked confidence board.
              </p>
            </div>
          </CardContent>
        </Card>

        {!isAuthenticated && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-foreground">
                You can explore the workflow. Sign in when you are ready to run
                the gem check.
              </p>
              <Button asChild>
                <Link to="/sign-in">Sign In to Identify</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr]">
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Input Panel</CardTitle>
              <CardDescription>
                Upload an image and tune the number of returned matches.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <div className="space-y-2">
                  <Label htmlFor="gem-image">Gem image</Label>
                  <Input
                    key={fileInputKey}
                    id="gem-image"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={(event) => {
                      const selectedFile = event.target.files?.[0] ?? null;
                      setFile(selectedFile);
                      setResult(null);
                      setFormErrors((previous) => ({
                        ...previous,
                        file: undefined,
                      }));
                    }}
                  />
                  {formErrors.file && (
                    <p className="text-sm text-destructive">
                      {formErrors.file}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Use a clear, centered gem image for stronger predictions.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topk">Number of likely matches</Label>
                  <Input
                    id="topk"
                    type="number"
                    min={1}
                    max={10}
                    value={topk}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (Number.isNaN(next)) {
                        return;
                      }

                      setTopk(Math.max(1, Math.min(10, next)));
                      setFormErrors((previous) => ({
                        ...previous,
                        topk: undefined,
                      }));
                    }}
                  />
                  {formErrors.topk && (
                    <p className="text-sm text-destructive">
                      {formErrors.topk}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Choose from 1 to 10 possible classes.
                  </p>
                </div>

                <div className="space-y-2">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || !isAuthenticated}
                  >
                    {isSubmitting ? "Checking your image..." : "Identify Gem"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleClearForm}
                    disabled={isSubmitting}
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Preview Workspace</CardTitle>
                <CardDescription>
                  Validate the uploaded image before running the prediction.
                </CardDescription>
              </CardHeader>

              <CardContent>
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Gem preview"
                    className="h-64 w-full rounded-xl border object-cover sm:h-72"
                  />
                ) : (
                  <div className="flex h-64 items-center justify-center rounded-xl border border-dashed bg-muted/30 text-center sm:h-72">
                    <p className="max-w-xs text-sm text-muted-foreground">
                      Upload a gemstone image from the left panel to preview it
                      here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prediction Board</CardTitle>
                <CardDescription>
                  Highest-confidence class appears first, followed by
                  alternatives.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {!result && (
                  <div className="rounded-lg border border-dashed p-4">
                    <p className="text-sm text-muted-foreground">
                      No prediction yet. Upload an image, then click Identify
                      Gem.
                    </p>
                  </div>
                )}

                {result && allPredictions.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const topPrediction = allPredictions[0];
                          const params = new URLSearchParams({
                            gem_type: topPrediction.label,
                          });
                          navigate(`/price-predictions?${params.toString()}`);
                        }}
                      >
                        Use Top Match for Price Prediction
                      </Button>
                    </div>

                    {allPredictions.map((prediction, index) => (
                      <div
                        key={`${prediction.label}-${index}`}
                        className={`space-y-2 rounded-lg border p-4 ${
                          index === 0
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "bg-background"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium sm:text-base">
                            {prediction.label}
                          </p>
                          <div className="flex items-center gap-2">
                            {index === 0 && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                                Top match
                              </span>
                            )}
                            <p className="text-xs text-muted-foreground">
                              {prediction.confidence !== null
                                ? `${prediction.confidence.toFixed(2)}%`
                                : "Confidence unavailable"}
                            </p>
                          </div>
                        </div>

                        {prediction.confidence !== null && (
                          <div className="h-2 w-full rounded-full bg-muted">
                            <div
                              className={`h-2 rounded-full ${
                                index === 0 ? "bg-primary" : "bg-primary/70"
                              }`}
                              style={{
                                width: toProgressWidth(prediction.confidence),
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
