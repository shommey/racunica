"use client";

import { useState } from "react";
import {
  Copy,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Archive,
  MoreHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { type BillListItem } from "@/types/bill";
import { useBillMutations } from "@/hooks/use-bill-mutations";
import { toast } from "sonner";

export interface BillQuickActionsProps {
  bill: BillListItem;
  trigger?: React.ReactNode;
  onViewDetails?: (bill: BillListItem) => void;
  onEdit?: (bill: BillListItem) => void;
  showCopyActions?: boolean;
  showArchiveAction?: boolean;
  showDeleteAction?: boolean;
  align?: "start" | "end" | "center";
}

export function BillQuickActions({
  bill,
  trigger,
  onViewDetails,
  onEdit,
  showCopyActions = true,
  showArchiveAction = true,
  showDeleteAction = true,
  align = "end",
}: BillQuickActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const billActions = useBillMutations();

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(bill.recipientAccount);
      toast.success("Račun primaoca kopiran");
    } catch {
      toast.error("Kopiranje nije uspelo");
    }
  };

  const handleCopyReference = async () => {
    if (!bill.referenceNumber) return;
    try {
      await navigator.clipboard.writeText(bill.referenceNumber);
      toast.success("Poziv na broj kopiran");
    } catch {
      toast.error("Kopiranje nije uspelo");
    }
  };

  const handleStatusToggle = () => {
    billActions.togglePaid(bill);
  };

  const handleArchive = () => {
    billActions.archive(bill);
  };

  const handleDelete = () => {
    billActions.remove(bill);
    setShowDeleteDialog(false);
  };

  const defaultTrigger = (
    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
      <span className="sr-only">Otvori meni</span>
      <MoreHorizontal className="h-4 w-4" />
    </Button>
  );

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>{trigger ?? defaultTrigger}</PopoverTrigger>
        <PopoverContent align={align} className="p-1">
          <div className="space-y-1">
            {/* View Details */}
            {onViewDetails && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-full justify-start"
                onClick={() => onViewDetails(bill)}
              >
                <Eye className="mr-2 h-4 w-4" />
                Prikaži detalje
              </Button>
            )}

            {/* Status Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-full justify-start"
              onClick={handleStatusToggle}
              disabled={billActions?.isUpdatingStatus}
            >
              {bill.status === "PAID" ? (
                <>
                  <Clock className="mr-2 h-4 w-4" />
                  Označi kao neplaćen
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Označi kao plaćen
                </>
              )}
            </Button>

            {showArchiveAction && bill.status !== "ARCHIVED" && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-full justify-start"
                onClick={handleArchive}
                disabled={billActions.isArchiving}
              >
                <Archive className="mr-2 h-4 w-4" />
                Arhiviraj
              </Button>
            )}

            {showCopyActions && (
              <>
                <Separator className="my-1" />
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-full justify-start"
                  onClick={handleCopyAccount}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Kopiraj račun primaoca
                </Button>

                {bill.referenceNumber && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-full justify-start"
                    onClick={handleCopyReference}
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Kopiraj poziv na broj
                  </Button>
                )}
              </>
            )}

            {onEdit && (
              <>
                <Separator className="my-1" />
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-full justify-start"
                  onClick={() => onEdit(bill)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Uredi
                </Button>
              </>
            )}

            {showDeleteAction && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => setShowDeleteDialog(true)}
                disabled={billActions.isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Obriši
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Obriši račun</AlertDialogTitle>
            <AlertDialogDescription>
              Da li ste sigurni da želite da obrišete račun od{" "}
              <strong>{bill.recipientName}</strong> u iznosu od{" "}
              <strong>{Number(bill.amount).toLocaleString("sr-RS")} rsd</strong>?
              <br />
              <br />
              Ova akcija se ne može poništiti.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Otkaži</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Obriši račun
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
