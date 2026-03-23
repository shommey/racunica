"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BillsHeader } from "@/components/bills/bills-header";
import { BillsFiltersRenderer } from "@/components/bills/bills-filters-renderer";
import { BillsContent } from "@/components/bills/bills-content";
import { BillsPagination } from "@/components/bills/bills-pagination";
import { BillDetailedView } from "@/components/bills/bill-detailed-view";
import { useBillsParams } from "@/hooks/use-bills-params";
import { api } from "@/trpc/react";
import { type BillListItem } from "@/types/bill";
import { type BillStatus } from "@/types/nbs-qr";

export interface BillsContainerProps {
  className?: string;
  title?: string;
  description?: string;
}

export function BillsContainer({
  className,
  title = "Vaši Računi",
  description,
}: BillsContainerProps) {
  const { params, dateRange, tagIds, actions } = useBillsParams();

  const [selectedBill, setSelectedBill] = useState<BillListItem | null>(null);
  const [isDetailedViewOpen, setIsDetailedViewOpen] = useState(false);

  const handleBillClick = (bill: BillListItem) => {
    setSelectedBill(bill);
    setIsDetailedViewOpen(true);
  };

  const handleCloseDetailedView = () => {
    setIsDetailedViewOpen(false);
    setSelectedBill(null);
  };

  const {
    data: billsResponse,
    isLoading,
    error,
  } = api.utilityBill.getAll.useQuery({
    page: params.page,
    limit: params.limit,
    status:
      params.status !== "all"
        ? (params.status as Exclude<BillStatus, "OVERDUE">)
        : undefined,
    search: params.search || undefined,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    startDate: dateRange?.from,
    endDate: dateRange?.to,
    tagIds: tagIds.length > 0 ? tagIds : undefined,
  });

  const bills = billsResponse?.bills ?? [];
  const pagination = billsResponse?.pagination;

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            Greška pri učitavanju računa: {error.message}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <BillsHeader
        title={title}
        description={description}
        viewMode={params.view}
        onViewModeChange={actions.setView}
      />

      <BillsFiltersRenderer />

      <BillsContent
        bills={bills}
        loading={isLoading}
        viewMode={params.view}
        sortBy={params.sortBy}
        sortOrder={params.sortOrder}
        onSortChange={actions.setSort}
        onBillClick={handleBillClick}
      />

      <BillsPagination
        bills={bills}
        pagination={pagination}
        limit={params.limit}
        onPageChange={actions.setPage}
        onLimitChange={actions.setLimit}
      />

      <BillDetailedView
        billId={selectedBill?.id ?? null}
        isOpen={isDetailedViewOpen}
        onClose={handleCloseDetailedView}
      />
    </div>
  );
}
