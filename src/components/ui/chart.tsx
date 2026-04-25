import * as React from "react";
import * as RechartsPrimitive from "recharts";

import { cn } from "@/lib/utils";

export type ChartConfig = {
  [key: string]: {
    label?: React.ReactNode;
    color?: string;
  };
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }

  return context;
}

type ChartContainerProps = React.ComponentProps<"div"> & {
  config: ChartConfig;
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"];
};

type ChartStyle = React.CSSProperties & {
  [key: `--color-${string}`]: string;
};

export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  ChartContainerProps
>(({ id, className, children, config, style, ...props }, ref) => {
  const uniqueId = React.useId().replace(/:/g, "");
  const chartId = id ?? `chart-${uniqueId}`;

  const chartStyle = React.useMemo(() => {
    const cssVars = Object.entries(config).reduce(
      (acc, [key, item]) => {
        if (item.color) {
          acc[`--color-${key}`] = item.color;
        }

        return acc;
      },
      {} as Record<string, string>,
    );

    return {
      ...cssVars,
      ...style,
    } as ChartStyle;
  }, [config, style]);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        ref={ref}
        className={cn(
          "flex aspect-video w-full items-center justify-center text-xs",
          className,
        )}
        style={chartStyle}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});

ChartContainer.displayName = "ChartContainer";

export const ChartTooltip = RechartsPrimitive.Tooltip;

type TooltipEntry = {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string;
  color?: string;
};

type ChartTooltipContentProps = React.ComponentProps<"div"> & {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  hideLabel?: boolean;
};

export const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  ChartTooltipContentProps
>(({ active, payload, className, label, hideLabel = false }, ref) => {
  const { config } = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  const displayLabel =
    !hideLabel && typeof label === "string" && label.length > 0 ? label : null;

  return (
    <div
      ref={ref}
      className={cn(
        "grid min-w-[180px] gap-1 rounded-lg border bg-background px-3 py-2 text-xs shadow-md",
        className,
      )}
    >
      {displayLabel && (
        <p className="font-medium text-foreground">{displayLabel}</p>
      )}
      {payload.map((entry) => {
        const dataKey = String(entry.dataKey ?? "value");
        const itemConfig = config[dataKey];
        const color = entry.color ?? `var(--color-${dataKey})`;
        const value =
          typeof entry.value === "number"
            ? new Intl.NumberFormat("en-US", {
                maximumFractionDigits: 2,
              }).format(entry.value)
            : String(entry.value ?? "-");

        return (
          <div
            key={`${dataKey}-${entry.name}`}
            className="flex items-center gap-2"
          >
            <span
              className="size-2 rounded-[2px]"
              style={{ backgroundColor: color }}
            />
            <span className="text-muted-foreground">
              {itemConfig?.label ?? entry.name ?? dataKey}
            </span>
            <span className="ml-auto font-medium text-foreground">{value}</span>
          </div>
        );
      })}
    </div>
  );
});

ChartTooltipContent.displayName = "ChartTooltipContent";
