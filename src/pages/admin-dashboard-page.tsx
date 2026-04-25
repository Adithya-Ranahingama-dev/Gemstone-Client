import { Activity, BarChart3, Gem, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  type ChartConfig,
} from "@/components/ui";
import {
  type AdminBreakdownPoint,
  type AdminDashboardCounts,
  type AdminDailyPoint,
  type AdminPriceDistributionSummary,
  getAdminDashboardCounts,
  getClassConfidenceAnalytics,
  getClassDailyAnalytics,
  getClassGemTypesAnalytics,
  getPriceDailyAnalytics,
  getPriceDistributionAnalytics,
  getPriceGemTypesAnalytics,
} from "@/lib/api/admin-analytics";

type DailyChartPoint = {
  date: string;
  label: string;
  classCount: number;
  priceCount: number;
  totalCount: number;
};

const DEFAULT_DAYS_WINDOW = 30;
const DAY_FILTER_OPTIONS = [7, 14, 30, 90, 180, 365] as const;

const dailyChartConfig = {
  classCount: {
    label: "Class",
    color: "var(--chart-1)",
  },
  priceCount: {
    label: "Price",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const gemTypeChartConfig = {
  count: {
    label: "Predictions",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const confidenceChartConfig = {
  count: {
    label: "Classifications",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatPercentage(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
  }).format(value);
}

function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDateLabel(rawDate: string): string {
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) {
    return rawDate;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function normalizeBreakdown(
  points: AdminBreakdownPoint[],
): AdminBreakdownPoint[] {
  return points
    .map((point) => ({
      label: point.label,
      count: Number.isFinite(point.count) ? point.count : 0,
    }))
    .filter((point) => point.count > 0)
    .sort((left, right) => right.count - left.count);
}

function combineDailySeries(
  classSeries: AdminDailyPoint[],
  priceSeries: AdminDailyPoint[],
): DailyChartPoint[] {
  const merged = new Map<string, DailyChartPoint>();

  for (const point of classSeries) {
    const existing = merged.get(point.date);

    if (existing) {
      existing.classCount += point.count;
      existing.totalCount += point.count;
      continue;
    }

    merged.set(point.date, {
      date: point.date,
      label: formatDateLabel(point.date),
      classCount: point.count,
      priceCount: 0,
      totalCount: point.count,
    });
  }

  for (const point of priceSeries) {
    const existing = merged.get(point.date);

    if (existing) {
      existing.priceCount += point.count;
      existing.totalCount += point.count;
      continue;
    }

    merged.set(point.date, {
      date: point.date,
      label: formatDateLabel(point.date),
      classCount: 0,
      priceCount: point.count,
      totalCount: point.count,
    });
  }

  return [...merged.values()].sort((left, right) => {
    const leftTime = new Date(left.date).getTime();
    const rightTime = new Date(right.date).getTime();

    if (Number.isNaN(leftTime) || Number.isNaN(rightTime)) {
      return left.date.localeCompare(right.date);
    }

    return leftTime - rightTime;
  });
}

function EmptyChartState({ label }: { label: string }) {
  return (
    <div className="rounded-md border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}

export function AdminDashboardPage() {
  const [selectedDays, setSelectedDays] = useState<number>(DEFAULT_DAYS_WINDOW);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [counts, setCounts] = useState<AdminDashboardCounts>({
    totalUsers: 0,
    totalPredictions: 0,
    totalClassPredictions: 0,
    totalPricePredictions: 0,
  });
  const [classGemTypes, setClassGemTypes] = useState<AdminBreakdownPoint[]>([]);
  const [priceGemTypes, setPriceGemTypes] = useState<AdminBreakdownPoint[]>([]);
  const [classConfidence, setClassConfidence] = useState<AdminBreakdownPoint[]>(
    [],
  );
  const [priceDistribution, setPriceDistribution] =
    useState<AdminPriceDistributionSummary>({
      samplesWithPrice: 0,
      minPrice: 0,
      maxPrice: 0,
      avgPrice: 0,
      p50Price: 0,
      p90Price: 0,
    });
  const [classDaily, setClassDaily] = useState<AdminDailyPoint[]>([]);
  const [priceDaily, setPriceDaily] = useState<AdminDailyPoint[]>([]);

  useEffect(() => {
    let isActive = true;

    const loadAnalytics = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const [
          dashboardCounts,
          nextClassGemTypes,
          nextPriceGemTypes,
          nextClassConfidence,
          nextPriceDistribution,
          nextClassDaily,
          nextPriceDaily,
        ] = await Promise.all([
          getAdminDashboardCounts(),
          getClassGemTypesAnalytics({ days: selectedDays, limit: 8 }),
          getPriceGemTypesAnalytics({ days: selectedDays, limit: 8 }),
          getClassConfidenceAnalytics({ days: selectedDays }),
          getPriceDistributionAnalytics({ days: selectedDays }),
          getClassDailyAnalytics({ days: selectedDays }),
          getPriceDailyAnalytics({ days: selectedDays }),
        ]);

        if (!isActive) {
          return;
        }

        setCounts(dashboardCounts);
        setClassGemTypes(normalizeBreakdown(nextClassGemTypes).slice(0, 8));
        setPriceGemTypes(normalizeBreakdown(nextPriceGemTypes).slice(0, 8));
        setClassConfidence(normalizeBreakdown(nextClassConfidence).slice(0, 8));
        setPriceDistribution(nextPriceDistribution);
        setClassDaily(nextClassDaily);
        setPriceDaily(nextPriceDaily);
      } catch (error) {
        if (!isActive) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load dashboard analytics right now. Please try again.";

        setErrorMessage(message);
        toast.error(message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadAnalytics();

    return () => {
      isActive = false;
    };
  }, [selectedDays]);

  const dailyTrendData = useMemo(
    () => combineDailySeries(classDaily, priceDaily),
    [classDaily, priceDaily],
  );

  const classShare = useMemo(() => {
    if (counts.totalPredictions <= 0) {
      return 0;
    }

    return (counts.totalClassPredictions / counts.totalPredictions) * 100;
  }, [counts.totalClassPredictions, counts.totalPredictions]);

  const summaryCards = [
    {
      label: "Total Users",
      value: counts.totalUsers,
      hint: "Registered accounts",
      icon: Users,
    },
    {
      label: "Total Predictions",
      value: counts.totalPredictions,
      hint: "All model requests",
      icon: Activity,
    },
    {
      label: "Class Predictions",
      value: counts.totalClassPredictions,
      hint: `${formatPercentage(classShare)}% of total`,
      icon: Gem,
    },
    {
      label: "Price Predictions",
      value: counts.totalPricePredictions,
      hint: `Last ${selectedDays} day analytics`,
      icon: BarChart3,
    },
  ] as const;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Snapshot of user and prediction analytics for the last{" "}
              {selectedDays} days.
            </p>
          </div>

          <div className="flex w-full max-w-[220px] flex-col gap-1">
            <label
              htmlFor="days-filter"
              className="text-xs text-muted-foreground"
            >
              Analytics window
            </label>
            <Select
              value={String(selectedDays)}
              onValueChange={(value) => {
                const nextValue = Number(value);
                if (Number.isFinite(nextValue)) {
                  setSelectedDays(nextValue);
                }
              }}
            >
              <SelectTrigger id="days-filter" className="w-full">
                <SelectValue placeholder="Select days" />
              </SelectTrigger>
              <SelectContent>
                {DAY_FILTER_OPTIONS.map((dayOption) => (
                  <SelectItem key={dayOption} value={String(dayOption)}>
                    Last {dayOption} days
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {errorMessage && (
        <Card className="border-destructive/40">
          <CardContent className="p-4 text-sm text-destructive">
            {errorMessage}
          </CardContent>
        </Card>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <Card key={card.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {card.label}
                </CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold tracking-tight">
                  {isLoading ? "..." : formatCompact(card.value)}
                </div>
                <p className="text-xs text-muted-foreground">{card.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily Prediction Trend</CardTitle>
            <CardDescription>
              Class vs price requests over time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {dailyTrendData.length === 0 ? (
              <EmptyChartState label="No daily trend data available." />
            ) : (
              <ChartContainer config={dailyChartConfig} className="h-72 w-full">
                <LineChart
                  data={dailyTrendData}
                  margin={{ left: 8, right: 8, top: 8 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    dataKey="classCount"
                    type="monotone"
                    stroke="var(--color-classCount)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    dataKey="priceCount"
                    type="monotone"
                    stroke="var(--color-priceCount)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Classification by Gem Type</CardTitle>
            <CardDescription>
              Top gem classes by prediction count.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {classGemTypes.length === 0 ? (
              <EmptyChartState label="No class gem-type data available." />
            ) : (
              <ChartContainer
                config={gemTypeChartConfig}
                className="h-72 w-full"
              >
                <BarChart
                  data={classGemTypes}
                  margin={{ left: 8, right: 8, top: 8 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={8}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={6} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Price Predictions by Gem Type</CardTitle>
            <CardDescription>
              Top gem types in price prediction requests.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {priceGemTypes.length === 0 ? (
              <EmptyChartState label="No price gem-type data available." />
            ) : (
              <ChartContainer
                config={gemTypeChartConfig}
                className="h-72 w-full"
              >
                <BarChart
                  data={priceGemTypes}
                  margin={{ left: 8, right: 8, top: 8 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={8}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={6} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Confidence and Price Distribution</CardTitle>
            <CardDescription>
              Confidence buckets and summary price distribution statistics.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {classConfidence.length === 0 ? (
              <EmptyChartState label="No confidence data available." />
            ) : (
              <ChartContainer
                config={confidenceChartConfig}
                className="h-44 w-full"
              >
                <BarChart
                  data={classConfidence}
                  margin={{ left: 8, right: 8, top: 8 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={8}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={6} />
                </BarChart>
              </ChartContainer>
            )}

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Samples</p>
                <p className="text-sm font-medium">
                  {priceDistribution.samplesWithPrice}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Average Price</p>
                <p className="text-sm font-medium">
                  {formatUsd(priceDistribution.avgPrice)}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Median (P50)</p>
                <p className="text-sm font-medium">
                  {formatUsd(priceDistribution.p50Price)}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">P90 Price</p>
                <p className="text-sm font-medium">
                  {formatUsd(priceDistribution.p90Price)}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Min Price</p>
                <p className="text-sm font-medium">
                  {formatUsd(priceDistribution.minPrice)}
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Max Price</p>
                <p className="text-sm font-medium">
                  {formatUsd(priceDistribution.maxPrice)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
