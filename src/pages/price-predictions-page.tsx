import { type FormEvent, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Check, ChevronsUpDown } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Label,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Input,
} from "@/components/ui";
import {
  clarityOptions,
  colorOptions,
  enhancementOptions,
  gemTypeOptions,
  originOptions,
  shapeOptions,
} from "@/lib/gem-attribute-options";
import { predictGemPrice } from "@/lib/api/prediction";
import { cn } from "@/lib/utils";

type SearchableSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  disabled?: boolean;
};

function SearchableSelect({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled = false,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          <span className="truncate text-left">{value || placeholder}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option}
                  value={option}
                  onSelect={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 size-4",
                      value === option ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {option}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function toNullableNumber(value: string): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function getNumericValue(
  source: Record<string, unknown>,
  keys: string[],
): number | null {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return null;
}

function extractPredictedPrice(result: Record<string, unknown>): number | null {
  return getNumericValue(result, [
    "predicted_price",
    "estimated_price",
    "price",
    "prediction",
    "value",
  ]);
}

function extractPriceRange(
  result: Record<string, unknown>,
): { min: number; max: number } | null {
  const possibleObjects = ["range", "price_range", "bounds", "interval"];

  for (const key of possibleObjects) {
    const value = result[key];
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      continue;
    }

    const row = value as Record<string, unknown>;
    const min = getNumericValue(row, ["min", "low", "lower", "from"]);
    const max = getNumericValue(row, ["max", "high", "upper", "to"]);

    if (min !== null && max !== null) {
      return { min, max };
    }
  }

  return null;
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function PricePredictionsPage() {
  const [searchParams] = useSearchParams();
  const [gemType, setGemType] = useState(
    () => searchParams.get("gem_type")?.trim() ?? "",
  );
  const [color, setColor] = useState("");
  const [clarity, setClarity] = useState("");
  const [origin, setOrigin] = useState("");
  const [lengthMm, setLengthMm] = useState("");
  const [widthMm, setWidthMm] = useState("");
  const [heightMm, setHeightMm] = useState("");
  const [weightCt, setWeightCt] = useState("");
  const [shape, setShape] = useState("");
  const [enhancements, setEnhancements] = useState("");
  const [isHeightMissing, setIsHeightMissing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const isAuthenticated = Boolean(localStorage.getItem("auth_token"));

  const predictedPrice = useMemo(
    () => (result ? extractPredictedPrice(result) : null),
    [result],
  );
  const priceRange = useMemo(
    () => (result ? extractPriceRange(result) : null),
    [result],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!localStorage.getItem("auth_token")) {
      toast.error("Please sign in to perform price predictions.");
      return;
    }

    const lengthValue = toNullableNumber(lengthMm);
    const widthValue = toNullableNumber(widthMm);
    const weightValue = toNullableNumber(weightCt);
    const parsedHeightValue = toNullableNumber(heightMm);
    const heightValue = isHeightMissing ? 0 : parsedHeightValue;

    if (lengthValue === null || lengthValue <= 0) {
      toast.error("Please provide a valid length in mm.");
      return;
    }

    if (widthValue === null || widthValue <= 0) {
      toast.error("Please provide a valid width in mm.");
      return;
    }

    if (!isHeightMissing && (heightValue === null || heightValue <= 0)) {
      toast.error("Please provide a valid height in mm.");
      return;
    }

    if (weightValue === null || weightValue <= 0) {
      toast.error("Please provide a valid weight in carats.");
      return;
    }

    if (!shape.trim()) {
      toast.error("Please provide the gemstone shape.");
      return;
    }

    if (!enhancements.trim()) {
      toast.error("Please provide enhancements information.");
      return;
    }

    if (!gemType.trim()) {
      toast.error("Please provide gem type.");
      return;
    }

    if (!color.trim()) {
      toast.error("Please provide color.");
      return;
    }

    if (!clarity.trim()) {
      toast.error("Please provide clarity.");
      return;
    }

    if (!origin.trim()) {
      toast.error("Please provide origin.");
      return;
    }

    const safeHeight = heightValue ?? 0;
    const payload: Record<string, unknown> = {
      gem_type: gemType.trim(),
      color: color.trim(),
      clarity: clarity.trim(),
      origin: origin.trim(),
      length_mm: lengthValue,
      width_mm: widthValue,
      height_mm: safeHeight,
      weight_ct: weightValue,
      est_volume_mm3: lengthValue * widthValue * safeHeight,
      lw_ratio: widthValue > 0 ? lengthValue / widthValue : 0,
      lh_ratio: safeHeight > 0 ? lengthValue / safeHeight : 0,
      wh_ratio: safeHeight > 0 ? widthValue / safeHeight : 0,
      is_height_missing: isHeightMissing,
      shape: shape.trim(),
      enhancements: enhancements.trim(),
    };

    setIsSubmitting(true);

    try {
      const response = await predictGemPrice({ payload });
      setResult(response);
      toast.success("Price estimated successfully.");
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

  const handleClear = () => {
    setGemType("");
    setColor("");
    setClarity("");
    setOrigin("");
    setLengthMm("");
    setWidthMm("");
    setHeightMm("");
    setWeightCt("");
    setShape("");
    setEnhancements("");
    setIsHeightMissing(false);
    setResult(null);
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <section className="w-full space-y-6">
        <Card className="overflow-hidden border-primary/25 bg-gradient-to-br from-primary/10 via-background to-background">
          <CardContent className="space-y-2 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/80">
              Gemstone Valuation
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Price Predictions
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              Enter gemstone attributes to estimate a likely market price and a
              confidence range.
            </p>
          </CardContent>
        </Card>

        {!isAuthenticated && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-foreground">
                You can explore the form. Sign in to run price prediction.
              </p>
              <Button asChild>
                <Link to="/sign-in">Sign In to Predict</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Gem Attributes</CardTitle>
              <CardDescription>
                Fill all required fields to match the price API contract.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                <div className="space-y-2">
                  <Label htmlFor="gem-type">Gem Type</Label>
                  <SearchableSelect
                    value={gemType}
                    onChange={setGemType}
                    options={gemTypeOptions}
                    placeholder="Select gem type"
                    searchPlaceholder="Search gem type..."
                    emptyText="No gem type found."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="color">Color</Label>
                  <SearchableSelect
                    value={color}
                    onChange={setColor}
                    options={colorOptions}
                    placeholder="Select color"
                    searchPlaceholder="Search color..."
                    emptyText="No color found."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clarity">Clarity</Label>
                  <SearchableSelect
                    value={clarity}
                    onChange={setClarity}
                    options={clarityOptions}
                    placeholder="Select clarity"
                    searchPlaceholder="Search clarity..."
                    emptyText="No clarity found."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="origin">Origin</Label>
                  <SearchableSelect
                    value={origin}
                    onChange={setOrigin}
                    options={originOptions}
                    placeholder="Select origin"
                    searchPlaceholder="Search origin..."
                    emptyText="No origin found."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="length-mm">Length (mm)</Label>
                  <Input
                    id="length-mm"
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="e.g., 8.10"
                    value={lengthMm}
                    onChange={(event) => setLengthMm(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="width-mm">Width (mm)</Label>
                  <Input
                    id="width-mm"
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="e.g., 6.30"
                    value={widthMm}
                    onChange={(event) => setWidthMm(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="height-mm">Height (mm)</Label>
                  <Input
                    id="height-mm"
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="e.g., 4.20"
                    value={heightMm}
                    onChange={(event) => setHeightMm(event.target.value)}
                    disabled={isHeightMissing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="weight-ct">Weight (ct)</Label>
                  <Input
                    id="weight-ct"
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="e.g., 1.35"
                    value={weightCt}
                    onChange={(event) => setWeightCt(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shape">Shape</Label>
                  <SearchableSelect
                    value={shape}
                    onChange={setShape}
                    options={shapeOptions}
                    placeholder="Select shape"
                    searchPlaceholder="Search shape..."
                    emptyText="No shape found."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="enhancements">Enhancements</Label>
                  <SearchableSelect
                    value={enhancements}
                    onChange={setEnhancements}
                    options={enhancementOptions}
                    placeholder="Select enhancements"
                    searchPlaceholder="Search enhancements..."
                    emptyText="No enhancement found."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="flex items-center gap-2 rounded-md border p-3">
                  <input
                    id="is-height-missing"
                    type="checkbox"
                    checked={isHeightMissing}
                    onChange={(event) => {
                      const checked = event.target.checked;
                      setIsHeightMissing(checked);
                      if (checked) {
                        setHeightMm("");
                      }
                    }}
                  />
                  <Label htmlFor="is-height-missing" className="text-sm">
                    Height is unavailable
                  </Label>
                </div>

                <div className="space-y-2">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting || !isAuthenticated}
                  >
                    {isSubmitting ? "Estimating price..." : "Predict Price"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleClear}
                    disabled={isSubmitting}
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Prediction Result</CardTitle>
              <CardDescription>
                View the model output and parsed price summary.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {!result && (
                <div className="rounded-lg border border-dashed p-4">
                  <p className="text-sm text-muted-foreground">
                    No result yet. Fill the form and click Predict Price.
                  </p>
                </div>
              )}

              {result && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border bg-primary/5 p-4">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Estimated price
                      </p>
                      <p className="mt-1 text-2xl font-semibold text-primary">
                        {predictedPrice !== null
                          ? formatUsd(predictedPrice)
                          : "Unavailable"}
                      </p>
                    </div>

                    <div className="rounded-lg border p-4">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Expected range
                      </p>
                      <p className="mt-1 text-base font-medium">
                        {priceRange
                          ? `${formatUsd(priceRange.min)} - ${formatUsd(
                              priceRange.max,
                            )}`
                          : "Unavailable"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border bg-muted/30 p-4">
                    <p className="text-sm font-medium">Raw API response</p>
                    <pre className="mt-2 overflow-x-auto text-xs text-muted-foreground">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
