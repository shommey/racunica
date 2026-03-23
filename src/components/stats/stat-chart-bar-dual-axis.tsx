"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useIsMobile } from "@/hooks/use-is-mobile";

interface StatChartBarDualAxisProps {
  title?: string;
  description?: string;
  data?: Array<Record<string, string | number>>;
  config?: ChartConfig;
  xAxisKey?: string;
  leftBarKey?: string;
  rightBarKey?: string;
  leftAxisLabel?: string;
  rightAxisLabel?: string;
  showFooter?: boolean;
  footerTrend?: {
    value: number;
    isPositive?: boolean;
    label: string;
  };
  footerDescription?: string;
}

export function StatChartBarDualAxis({
  title = "Dual Axis Bar Chart",
  description,
  data = [],
  config = {},
  xAxisKey = "month",
  leftBarKey = "amount",
  rightBarKey = "count",
  leftAxisLabel,
  rightAxisLabel,
  showFooter = true,
  footerTrend,
  footerDescription,
}: StatChartBarDualAxisProps) {
  const isMobile = useIsMobile(640);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="p-0">
        <ChartContainer
          config={config}
          className="h-[250px] w-full sm:h-[300px]"
        >
          <BarChart
            accessibilityLayer
            data={data}
            margin={
              isMobile
                ? {
                    top: 10,
                    left: 0,
                    right: 0,
                    bottom: 5,
                  }
                : {
                    top: 20,
                    left: 12,
                    right: 12,
                    bottom: 5,
                  }
            }
          >
            <CartesianGrid vertical={false} />

            {/* X-Axis */}
            <XAxis
              dataKey={xAxisKey}
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => String(value).slice(0, 3)}
            />

            {/* Left Y-Axis */}
            <YAxis
              yAxisId="left"
              orientation="left"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={isMobile ? false : { fontSize: 12 }}
              width={isMobile ? 0 : undefined}
              label={
                !isMobile && leftAxisLabel
                  ? {
                      value: leftAxisLabel,
                      angle: -90,
                      position: "insideLeft",
                      style: { textAnchor: "middle" },
                    }
                  : undefined
              }
              tickFormatter={(value) => {
                if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
                if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                // eslint-disable-next-line @typescript-eslint/no-unsafe-return
                return value;
              }}
            />

            {/* Right Y-Axis */}
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={isMobile ? false : { fontSize: 12 }}
              width={isMobile ? 0 : undefined}
              label={
                !isMobile && rightAxisLabel
                  ? {
                      value: rightAxisLabel,
                      angle: 90,
                      position: "insideRight",
                      style: { textAnchor: "middle" },
                    }
                  : undefined
              }
            />

            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />

            {/* Left Bar (Primary) */}
            <Bar
              dataKey={leftBarKey}
              yAxisId="left"
              fill={`var(--color-${leftBarKey})`}
              radius={[4, 4, 0, 0]}
              opacity={0.8}
            />

            {/* Right Bar (Secondary) */}
            <Bar
              dataKey={rightBarKey}
              yAxisId="right"
              fill={`var(--color-${rightBarKey})`}
              radius={[4, 4, 0, 0]}
              opacity={0.6}
            />
          </BarChart>
        </ChartContainer>

        {isMobile && (leftAxisLabel ?? rightAxisLabel) && (
          <div className="mt-4 flex justify-center gap-6 text-sm">
            {leftAxisLabel && (
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded"
                  style={{ backgroundColor: `var(--color-${leftBarKey})` }}
                />
                <span>{leftAxisLabel}</span>
              </div>
            )}
            {rightAxisLabel && (
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded"
                  style={{ backgroundColor: `var(--color-${rightBarKey})` }}
                />
                <span>{rightAxisLabel}</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
      {showFooter && (footerTrend ?? footerDescription) && (
        <CardFooter className="flex-col items-start gap-2 text-sm">
          {footerTrend && (
            <div className="flex gap-2 leading-none font-medium">
              {footerTrend.label}{" "}
              {footerTrend.isPositive ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
            </div>
          )}
          {footerDescription && (
            <div className="text-muted-foreground leading-none">
              {footerDescription}
            </div>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
