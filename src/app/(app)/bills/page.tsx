import { startOfMonth, endOfMonth } from "date-fns";
import { formatDate } from "@/lib/utils";
import { redirect } from "next/navigation";
import { api, HydrateClient } from "@/trpc/server";
import { BillsStats } from "./_components/bills-stats";
import { BillsContainer } from "@/components/bills/bills-container";

interface BillsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BillsPage({ searchParams }: BillsPageProps) {
  const params = await searchParams;

  // If no date params, redirect to current month
  if (!params.startDate || !params.endDate) {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const urlParams = new URLSearchParams();
    urlParams.set("startDate", monthStart.toISOString());
    urlParams.set("endDate", monthEnd.toISOString());

    redirect(`/bills?${urlParams.toString()}`);
  }

  const startDate = new Date(params.startDate as string);
  const endDate = new Date(params.endDate as string);

  const startDateUi = formatDate(startDate);
  const endDateUi = formatDate(endDate);

  await Promise.all([
    api.utilityBill.getAll.prefetch({
      page: 1,
      limit: 20,
      sortBy: "createdAt",
      sortOrder: "desc",
      startDate,
      endDate,
    }),
    api.utilityBill.getMonthlyStats.prefetch({
      startDate,
      endDate,
    }),
  ]);

  return (
    <HydrateClient>
    <div className="space-y-6 sm:space-y-8">
      <BillsStats />

      <BillsContainer
        title="Prikaz Računa"
        description={`Za period ${startDateUi} - ${endDateUi}`}
      />
    </div>
    </HydrateClient>
  );
}
