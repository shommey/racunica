import { BillsList } from "@/components/bills/bills-list";
import { DataTable } from "@/components/ui/data-table";
import { createColumns } from "@/components/bills/bills-table-columns";
import { type BillListItem } from "@/types/bill";
import { type SortingState } from "@tanstack/react-table";

type ViewMode = "grid" | "table";
type SortBy = "createdAt" | "scannedAt" | "amount" | "dueDate";
type SortOrder = "asc" | "desc";

interface BillsContentProps {
  bills: BillListItem[];
  loading: boolean;
  viewMode: ViewMode;
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSortChange: (sortBy: SortBy, sortOrder: SortOrder) => void;

  onBillClick: (bill: BillListItem) => void;
}

export function BillsContent({
  bills,
  loading,
  viewMode,
  sortBy,
  sortOrder,
  onSortChange,
  onBillClick,
}: BillsContentProps) {
  if (viewMode === "grid") {
    return <BillsList bills={bills} loading={loading} />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Učitavanje...</div>
      </div>
    );
  }

  if (bills.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">
          Nema računa koji odgovaraju kriterijumima.
        </div>
      </div>
    );
  }

  return (
    <DataTable
      columns={createColumns(onBillClick, undefined)}
      data={bills}
      sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
      onSortingChange={(updatedSorting) => {
        const currentSorting: SortingState = [
          { id: sortBy, desc: sortOrder === "desc" },
        ];
        const newSorting: SortingState =
          typeof updatedSorting === "function"
            ? updatedSorting(currentSorting)
            : updatedSorting;

        if (newSorting.length > 0 && newSorting[0]) {
          const firstSort = newSorting[0];
          const newSortBy = firstSort.id as SortBy;
          const newSortOrder = firstSort.desc ? "desc" : "asc";
          onSortChange(newSortBy, newSortOrder);
        }
      }}
    />
  );
}
