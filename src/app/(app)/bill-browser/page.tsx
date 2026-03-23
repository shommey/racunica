import { BillsContainer } from "@/components/bills/bills-container";
import { AllTimeStats } from "./_components/all-time-stats";
import { DetailedInsights } from "./_components/detailed-insights";
import { api, HydrateClient } from "@/trpc/server";

export default async function BillsBrowser() {
  await api.utilityBill.getAll.prefetch({
    page: 1,
    limit: 20,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  return (
    <HydrateClient>
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Svi računi</h1>
        <p className="text-muted-foreground">Pretraga i pregled svih unetih računa kroz vreme</p>
      </div>

      <AllTimeStats />
      <DetailedInsights />

      {/* Advanced Actions - Will implement later
      <div className="flex flex-wrap gap-4 p-4 bg-muted rounded-lg">
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md">
          Izvezi izveštaj
        </button>
        <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md">
          Prikaži trend
        </button>
        <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md">
          Grupisi po provajderu
        </button>
      </div> */}

      <BillsContainer
        title="Svi uneti računi"
        description="Pretraga kroz sve unete račune. Koristi filtere za naprednu pretragu."
        className="mb-6"
      />
    </div>
    </HydrateClient>
  );
}
