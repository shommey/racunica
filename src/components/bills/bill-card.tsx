"use client";

import { useState, useEffect } from "react";
import { differenceInDays } from "date-fns";
import { formatDate } from "@/lib/utils";
import { Calendar, MoreVertical } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type BillListItem } from "@/types/bill";
import { type PaymentType } from "@/types/nbs-qr";
import {
  formatAmount,
  generateUtilityBillTags,
  getDisplayStatus,
  getStatusColor,
  getStatusIcon,
  getStatusText,
  truncateText,
} from "@/lib/bill";
import { BillDetailedView } from "./bill-detailed-view";
import { BillQuickActions } from "./bill-quick-actions";
import { UtilityIcon } from "./utility-icon";
import { BillsTagsDisplay } from "@/components/tags/bills-tags-display";
import { useTagsStore } from "@/stores/use-tags-store";

export interface BillCardProps {
  bill: BillListItem;
  onEdit?: (bill: BillListItem) => void;
}

export function BillCard({ bill, onEdit }: BillCardProps) {
  const [showDetailedView, setShowDetailedView] = useState(false);

  const { getSystemTags } = useTagsStore();
  const [category, setCategory] = useState<
    ReturnType<typeof generateUtilityBillTags>[number] | undefined
  >(undefined);

  useEffect(() => {
    const categories = generateUtilityBillTags(
      { recipientName: bill.recipientName, paymentType: bill.paymentType as PaymentType, amount: Number(bill.amount) },
      getSystemTags(),
      true,
    );
    setCategory(categories[0]);
  }, [bill.recipientName, bill.paymentType, bill.amount, getSystemTags]);
  const displayStatus = getDisplayStatus(bill);

  const dueDateInfo = bill.dueDate
    ? (() => {
        const diffDays = differenceInDays(bill.dueDate, new Date());

        if (diffDays < 0) {
          return {
            text: `Rok za plaćanje prošao pre ${Math.abs(diffDays)} dan${Math.abs(diffDays) === 1 ? "" : "a"}`,
            urgent: true,
          };
        } else if (diffDays === 0) {
          return { text: "Rok za plaćanje danas", urgent: true };
        } else if (diffDays <= 3) {
          return {
            text: `Rok za plaćanje za ${diffDays} dan${diffDays === 1 ? "" : "a"}`,
            urgent: true,
          };
        } else if (diffDays <= 7) {
          return { text: `Rok za plaćanje za ${diffDays} dana`, urgent: false };
        } else {
          return {
            text: `Rok za plaćanje ${formatDate(bill.dueDate)}`,
            urgent: false,
          };
        }
      })()
    : null;

  return (
    <>
      <Card className="group relative w-full transition-shadow duration-200 hover:shadow-md">
        <CardHeader className="relative overflow-hidden pb-3">
          <div className="flex items-start justify-between">
            <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
              <div className="flex-shrink-0">
                <UtilityIcon category={category?.name} size={34} />
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  onClick={() => setShowDetailedView(true)}
                  className="cursor-pointer text-sm leading-tight font-semibold"
                  title={bill.recipientName}
                >
                  {truncateText(bill.recipientName)}
                </h3>
                <p className="text-muted-foreground mt-1 text-xs">
                  {bill.isManualEntry ? "Ručni unos" : "Skeniran QR"}
                </p>
              </div>
            </div>

            <BillQuickActions
              bill={bill}
              onViewDetails={() => setShowDetailedView(true)}
              onEdit={onEdit}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              }
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          {/* Primary Info - Amount & Status */}
          <div className="space-y-2 text-center">
            <div className="text-foreground text-2xl font-bold">
              {formatAmount(Number(bill.amount))}
            </div>
            <Badge
              className={`inline-flex items-center gap-1 ${getStatusColor(displayStatus)}`}
            >
              {(() => {
                const IconComponent = getStatusIcon(displayStatus);
                return <IconComponent className="h-3 w-3" />;
              })()}
              <span>{getStatusText(displayStatus)}</span>
            </Badge>
          </div>

          {dueDateInfo && (
            <div className="bg-muted/30 flex items-center justify-center gap-2 rounded-md px-3 py-2">
              <Calendar className="text-muted-foreground h-4 w-4" />
              <span
                className={`text-sm font-medium ${
                  dueDateInfo.urgent
                    ? "text-destructive"
                    : "text-muted-foreground"
                }`}
              >
                {dueDateInfo.text}
              </span>
            </div>
          )}

          <div className="mx-auto">
            <BillsTagsDisplay
              tags={bill.tags}
              size="sm"
              showEmpty
              className="justify-center text-center"
            />
          </div>

          <div className="border-border border-t pt-3">
            <div className="text-center">
              <span className="text-muted-foreground/80 text-xs">
                {bill.scannedAt
                  ? `Skenirano ${formatDate(bill.scannedAt)}`
                  : `Uneto ${formatDate(bill.createdAt)}`}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <BillDetailedView
        billId={bill.id}
        isOpen={showDetailedView}
        onClose={() => setShowDetailedView(false)}
      />
    </>
  );
}
