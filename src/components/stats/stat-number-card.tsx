import { Card, CardHeader, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatNumberCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  valueColor?: "default" | "success" | "warning" | "danger";
  className?: string;
  showCurrency?: boolean;
  trend?: {
    value: number;
    isPositive?: boolean;
    label?: string;
  };
}

const valueColorClasses = {
  default: "text-foreground",
  success: "text-green-600 dark:text-green-500",
  warning: "text-orange-600 dark:text-orange-500",
  danger: "text-red-600 dark:text-red-500",
};

function formatLargeNumber(
  value: string | number,
  showCurrency = false,
): { display: string; full: string; isAbbreviated: boolean } {
  if (typeof value === "string") {
    return { display: value, full: value, isAbbreviated: false };
  }

  const absValue = Math.abs(value);
  const currencySuffix = showCurrency ? " RSD" : "";

  if (absValue >= 1_000_000_000) {
    const abbreviated =
      (value / 1_000_000_000).toLocaleString("sr-RS", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }) +
      "B" +
      currencySuffix;
    const full = showCurrency
      ? new Intl.NumberFormat("sr-RS", {
          style: "currency",
          currency: "RSD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(value)
      : value.toLocaleString("sr-RS");
    return { display: abbreviated, full, isAbbreviated: true };
  }

  if (absValue >= 1_000_000) {
    const abbreviated =
      (value / 1_000_000).toLocaleString("sr-RS", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }) +
      "M" +
      currencySuffix;
    const full = showCurrency
      ? new Intl.NumberFormat("sr-RS", {
          style: "currency",
          currency: "RSD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(value)
      : value.toLocaleString("sr-RS");
    return { display: abbreviated, full, isAbbreviated: true };
  }

  if (absValue >= 10_000) {
    const abbreviated =
      (value / 1_000).toLocaleString("sr-RS", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }) +
      "K" +
      currencySuffix;
    const full = showCurrency
      ? new Intl.NumberFormat("sr-RS", {
          style: "currency",
          currency: "RSD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(value)
      : value.toLocaleString("sr-RS");
    return { display: abbreviated, full, isAbbreviated: true };
  }

  const formatted = showCurrency
    ? new Intl.NumberFormat("sr-RS", {
        style: "currency",
        currency: "RSD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value)
    : value.toLocaleString("sr-RS");
  return { display: formatted, full: formatted, isAbbreviated: false };
}

export function StatNumberCard({
  title,
  value,
  subtitle,
  icon: Icon,
  valueColor = "default",
  className,
  showCurrency = false,
  trend,
}: StatNumberCardProps) {
  return (
    <Card className={cn("@container/card", className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {Icon && (
              <div className="bg-muted/50 rounded-md p-1.5">
                <Icon className="text-muted-foreground h-4 w-4" />
              </div>
            )}
            <p className="text-muted-foreground text-sm font-medium">{title}</p>
          </div>

          {trend && (
            <Badge variant="outline" className="gap-1">
              {trend.isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {trend.isPositive ? "+" : ""}
              {trend.value}%
            </Badge>
          )}
        </div>

        <div
          className={cn(
            "text-2xl font-semibold tabular-nums @[250px]/card:text-3xl",
            valueColorClasses[valueColor],
          )}
        >
          {(() => {
            const formatted = formatLargeNumber(value, showCurrency);

            if (formatted.isAbbreviated) {
              return (
                <Popover>
                  <PopoverTrigger asChild>
                    <span className="cursor-pointer border-b border-dashed border-current/30 transition-colors hover:border-current/60">
                      {formatted.display}
                    </span>
                  </PopoverTrigger>
                  <PopoverContent className="w-fit p-2">
                    <p className="text-sm font-medium">{formatted.full}</p>
                  </PopoverContent>
                </Popover>
              );
            }

            return formatted.display;
          })()}
        </div>
      </CardHeader>

      {(subtitle ?? trend?.label) && (
        <CardFooter className="pt-0">
          <div className="flex flex-col gap-1 text-sm">
            {trend?.label && (
              <div className="flex items-center gap-2 font-medium">
                <span className="line-clamp-1">{trend.label}</span>
                {trend.isPositive ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
              </div>
            )}
            {subtitle && (
              <div className="text-muted-foreground">{subtitle}</div>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
