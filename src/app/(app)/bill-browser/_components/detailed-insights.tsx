"use client";

import { useMemo } from "react";
import { api } from "@/trpc/react";
import { StatChartBarDualAxis, StatRecordsCard } from "@/components/stats";

export function DetailedInsights() {
  const {
    data: topExpenses,
    isLoading: isExpensesLoading,
    error: expensesError,
  } = api.utilityBill.getTopExpenses.useQuery();

  const today = new Date();
  const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const startDate = new Date(today.getFullYear() - 1, today.getMonth() + 1, 1);

  const {
    data: monthlyAggregated,
    isLoading: isAggregationLoading,
    error: aggregationError,
  } = api.utilityBill.getMonthlyAggregation.useQuery({ startDate, endDate });

  const chartData = useMemo(() =>
    monthlyAggregated?.map((item) => ({
      month: new Date(item.month + "-01").toLocaleDateString("sr-Latn-RS", {
        month: "short",
        year: "2-digit",
      }),
      amount: Number(item.totalAmount),
      billCount: item.billCount,
    })) ?? []
  , [monthlyAggregated]);

  // Calculate monthly stats from aggregated data
  const monthlyStats = useMemo(() => {
    if (!monthlyAggregated || monthlyAggregated.length === 0) {
      return { averageMonthly: 0, highestMonth: null, lowestMonth: null };
    }

    const monthsWithData = monthlyAggregated.filter((m) => m.totalAmount > 0);
    if (monthsWithData.length === 0) {
      return { averageMonthly: 0, highestMonth: null, lowestMonth: null };
    }

    const total = monthsWithData.reduce((sum, m) => sum + m.totalAmount, 0);
    const averageMonthly = total / monthsWithData.length;

    const highestMonth = monthsWithData.reduce((prev, curr) =>
      curr.totalAmount > prev.totalAmount ? curr : prev
    );
    const lowestMonth = monthsWithData.reduce((prev, curr) =>
      curr.totalAmount < prev.totalAmount ? curr : prev
    );

    return { averageMonthly, highestMonth, lowestMonth };
  }, [monthlyAggregated]);

  const trend = useMemo(() => {
    if (!monthlyAggregated || monthlyAggregated.length < 2) {
      return { value: 0, isPositive: true, label: "Nedovoljno podataka za trend" };
    }

    const monthsWithData = monthlyAggregated.filter((item) => item.totalAmount > 0);
    if (monthsWithData.length < 2) {
      return { value: 0, isPositive: true, label: "Nedovoljno podataka za trend" };
    }

    const currentMonth = monthsWithData[monthsWithData.length - 1]!;
    const previousMonth = monthsWithData[monthsWithData.length - 2]!;

    const percentChange = ((currentMonth.totalAmount - previousMonth.totalAmount) / previousMonth.totalAmount) * 100;
    const isPositive = percentChange >= 0;
    const rounded = Math.abs(Math.round(percentChange * 10) / 10);

    return {
      value: rounded,
      isPositive,
      label: `${isPositive ? "Povećanje" : "Smanjenje"} od ${rounded}% u odnosu na prethodni mesec`,
    };
  }, [monthlyAggregated]);

  const isLoading = isExpensesLoading || isAggregationLoading;
  const hasError = expensesError ?? aggregationError;

  if (hasError) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="bg-destructive/10 border-destructive/20 rounded-lg border p-4">
          <div className="text-destructive text-sm">
            Greška pri učitavanju statistika
            {expensesError && <div className="mt-1">• Top troškovi</div>}
            {aggregationError && <div className="mt-1">• Mesečni podaci</div>}
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-card animate-pulse rounded-lg border p-4">
            <div className="bg-muted mb-4 h-6 rounded"></div>
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="flex justify-between">
                  <div className="bg-muted h-4 w-32 rounded"></div>
                  <div className="bg-muted h-4 w-20 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <StatChartBarDualAxis
          title="Ukupan Iznos i Broj Računa"
          description="Poslednjih 12 meseci"
          data={chartData}
          config={{
            amount: {
              label: "Iznos",
              color: "var(--chart-1)"
            },
            billCount: {
              label: "Broj Računa",
              color: "var(--chart-2)"
            },
          }}
          xAxisKey="month"
          leftBarKey="amount"
          rightBarKey="billCount"
          leftAxisLabel="Iznos (RSD)"
          rightAxisLabel="Broj Računa"
          footerTrend={trend}
          footerDescription="Poređenje iznosa i broja računa"
        />
      </div>
      <div className="lg:col-span-2 space-y-6">
        <StatRecordsCard
        title="Top 5 najvećih troškova"
        records={
          topExpenses?.slice(0, 5).map((expense, index) => ({
            key: expense.recipientName + '_' + index,
            value: `${Number(expense.amount).toLocaleString()} RSD`,
            valueClassName: "font-mono",
          })) ?? []
        }
        emptyStateText="Nema podataka o troškovima"
      />

      <StatRecordsCard
        title="Mesečne statistike"
        records={[
          {
            key: "Prosečno mesečno",
            value: monthlyStats.averageMonthly
              ? `${Math.round(monthlyStats.averageMonthly).toLocaleString()} RSD`
              : "N/A",
            valueClassName: "font-mono",
          },
          {
            key: "Najskuplji mesec",
            value: monthlyStats.highestMonth?.month ?? "N/A",
            valueClassName: "font-mono",
          },
          {
            key: "Najjeftiniji mesec",
            value: monthlyStats.lowestMonth?.month ?? "N/A",
            valueClassName: "font-mono",
          },
        ]}
        emptyStateText="Nema mesečnih statistika"
      />
      </div>
    </div>
  );
}
