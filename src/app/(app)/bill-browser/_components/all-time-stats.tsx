"use client";

import { Receipt, Coins, TrendingUp, Crown } from "lucide-react";
import { StatNumberCard } from "@/components/stats";
import { api } from "@/trpc/react";

export function AllTimeStats() {
  const {
    data: stats,
    isLoading,
    error,
  } = api.utilityBill.getAllTimeStats.useQuery();

  if (error) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="bg-destructive/10 border-destructive/20 rounded-lg border p-4">
          <div className="text-destructive text-sm">
            Greška pri učitavanju statistika
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-card animate-pulse rounded-lg border p-4">
            <div className="bg-muted mb-2 h-4 rounded"></div>
            <div className="bg-muted h-8 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatNumberCard
        title="Ukupno računa"
        value={stats?.totalCount ?? 0}
        icon={Receipt}
        valueColor="default"
      />
      <StatNumberCard
        title="Ukupno potrošeno"
        value={Number(stats?.totalAmount ?? 0)}
        icon={Coins}
        valueColor="default"
        showCurrency={true}
      />
      <StatNumberCard
        title="Prosečan račun"
        value={Number(stats?.averageAmount ?? 0)}
        icon={TrendingUp}
        valueColor="default"
        showCurrency={true}
      />
      <StatNumberCard
        title="Najskuplji račun"
        value={Number(stats?.maxAmount ?? 0)}
        icon={Crown}
        valueColor="warning"
        showCurrency={true}
      />
    </div>
  );
}
