"use client";

import { useSearchParams } from "next/navigation";
import { startOfMonth, endOfMonth } from "date-fns";
import { ReceiptText, Clock, CheckCircle, Coins } from "lucide-react";

import { StatNumberCard } from "@/components/stats";
import { api } from "@/trpc/react";

export function BillsStats() {
  const searchParams = useSearchParams();

  const getDateRange = () => {
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    if (startDateParam && endDateParam) {
      return {
        startDate: new Date(startDateParam),
        endDate: new Date(endDateParam),
      };
    }

    // Default to current month if no URL params
    const now = new Date();
    return {
      startDate: startOfMonth(now),
      endDate: endOfMonth(now),
    };
  };

  const { startDate, endDate } = getDateRange();

  const { data: stats } = api.utilityBill.getMonthlyStats.useQuery({
    startDate,
    endDate,
  });

  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatNumberCard
        title="Ukupno računa"
        value={stats.totalCount}
        icon={ReceiptText}
        valueColor="default"
      />
      <StatNumberCard
        title="Na čekanju"
        value={stats.pendingCount}
        icon={Clock}
        valueColor="warning"
      />
      <StatNumberCard
        title="Plaćeni"
        value={stats.paidCount}
        icon={CheckCircle}
        valueColor="success"
      />
      <StatNumberCard
        title="Ukupan iznos"
        value={Number(stats.totalAmount)}
        icon={Coins}
        valueColor="default"
        showCurrency={true}
      />
    </div>
  );
}
