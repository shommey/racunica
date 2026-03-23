"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { formatDate, DATE_FORMATS } from "@/lib/utils";
import { ArrowUpDown, Pencil, QrCode } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BillQuickActions } from "@/components/bills/bill-quick-actions";
import { type BillListItem } from "@/types/bill";
import {
  getDisplayStatus,
  formatAmount,
  getStatusColor,
  getStatusIcon,
  getStatusText,
} from "@/lib/bill";

export function createColumns(
  onRowClick?: (bill: BillListItem) => void,
  onEdit?: (bill: BillListItem) => void,
): ColumnDef<BillListItem>[] {
  return [
    {
      accessorKey: "recipientName",
      meta: {
        displayName: "Primalac",
      },
      size: 200,
      enableSorting: false,
      header: "Primalac",
      cell: ({ row }) => {
        const name = String(row.getValue("recipientName"));
        const bill = row.original;
        return (
          <div
            className={`font-medium ${onRowClick ? "hover:text-primary cursor-pointer" : ""}`}
            title={name}
            onClick={() => onRowClick?.(bill)}
          >
            {name}
          </div>
        );
      },
    },
    {
      accessorKey: "amount",
      meta: {
        displayName: "Iznos",
      },
      size: 120,
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Iznos
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("amount"));
        const formatted = formatAmount(amount);
        return (
          <div className="font-medium" title={formatted}>
            {formatted}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      meta: {
        displayName: "Status",
      },
      size: 100,
      enableSorting: false,
      header: "Status",
      cell: ({ row }) => {
        const bill = row.original;
        const displayStatus = getDisplayStatus(bill);
        const IconComponent = getStatusIcon(displayStatus);
        return (
          <Badge
            className={`inline-flex items-center gap-1 ${getStatusColor(displayStatus)}`}
          >
            <IconComponent className="h-3 w-3" />
            <span>{getStatusText(displayStatus)}</span>
          </Badge>
        );
      },
    },
    {
      accessorKey: "dueDate",
      meta: {
        displayName: "Rok plaćanja",
      },
      size: 120,
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Rok plaćanja
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const date = row.getValue("dueDate");
        const formatted = formatDate(date as Date, DATE_FORMATS.compact);
        return date ? (
          <div title={formatted}>{formatted}</div>
        ) : (
          <div className="text-muted-foreground">-</div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      meta: {
        displayName: "Kreirano",
      },
      size: 140,
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Kreirano
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const bill = row.original;
        const scannedAt = bill.scannedAt;
        const createdAt = bill.createdAt;

        if (scannedAt) {
          const formatted = formatDate(scannedAt, DATE_FORMATS.compactWithTime);
          return (
            <div
              className="flex items-center gap-1.5"
              title={`Skenirano: ${formatted}`}
            >
              <QrCode className="h-4 w-4 shrink-0" />
              <span>{formatted}</span>
            </div>
          );
        } else if (createdAt) {
          const formatted = formatDate(createdAt, DATE_FORMATS.compactWithTime);
          return (
            <div
              className="flex items-center gap-1.5"
              title={`Uneto ručno: ${formatted}`}
            >
              <Pencil className="h-4 w-4 shrink-0" />
              <span>{formatted}</span>
            </div>
          );
        } else {
          return <div className="text-muted-foreground">-</div>;
        }
      },
    },
    {
      id: "actions",
      meta: {
        displayName: "Akcije",
      },
      size: 60,
      enableHiding: false,
      cell: ({ row }) => {
        const bill = row.original;

        return (
          <BillQuickActions
            bill={bill}
            onViewDetails={onRowClick ? () => onRowClick(bill) : undefined}
            onEdit={onEdit}
          />
        );
      },
    },
  ];
}
