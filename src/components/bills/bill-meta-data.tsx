"use client";

import React, { useEffect, useState } from "react";
import { addDays } from "date-fns";
import { formatDate, DATE_FORMATS } from "@/lib/utils";
import {
  Edit2,
  Clock,
  Calendar as CalendarIcon,
  StickyNote,
  History,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { type DisplayableBill } from "@/types/bill";
import { type BillStatus } from "@/types/nbs-qr";
import { BillTagsManager } from "@/components/tags/bill-tags-manager";
import type { Tag } from "@prisma/client";

export interface BillMetaDataProps {
  bill: DisplayableBill;
  editedBill: Partial<DisplayableBill>;
  onFieldChange: (updates: Partial<DisplayableBill>) => void;
  isNewBill: boolean;
}

export function BillMetaData({
  bill,
  editedBill,
  onFieldChange,
  isNewBill,
}: BillMetaDataProps) {
  const [useCustomDates, setUseCustomDates] = useState(false);

  useEffect(() => {
    if (!bill.dueDate && !editedBill.dueDate) {
      const defaultDueDate = addDays(new Date(), 14);
      onFieldChange({ dueDate: defaultDueDate });
    }
  }, [bill.dueDate, editedBill.dueDate, onFieldChange]);

  const setDueDatePreset = (days: number) => {
    const newDueDate = addDays(new Date(), days);
    onFieldChange({ dueDate: newDueDate });
  };

  const getActivePreset = (): number | null => {
    const currentDueDate = editedBill.dueDate ?? bill.dueDate;
    if (!currentDueDate) return null;

    const today = new Date();
    const dueDate = new Date(currentDueDate);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (Math.abs(diffDays - 14) <= 1) return 14;
    if (Math.abs(diffDays - 30) <= 1) return 30;
    if (Math.abs(diffDays - 60) <= 1) return 60;
    if (Math.abs(diffDays - 90) <= 1) return 90;

    return null;
  };

  const activePreset = getActivePreset();

  return (
    <div className="space-y-4">
      <h4 className="flex items-center gap-2 font-semibold">
        <Edit2 className="h-4 w-4" />
        Dodatne informacije
      </h4>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <Clock className="h-3 w-3" />
            Status
          </Label>
          <Select
            value={editedBill.status ?? bill.status ?? "PENDING"}
            onValueChange={(value: BillStatus) =>
              onFieldChange({ status: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">Na čekanju</SelectItem>
              <SelectItem value="PAID">Plaćeno</SelectItem>
              <SelectItem value="ARCHIVED">Arhivirano</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2">
            <CalendarIcon className="h-3 w-3" />
            Rok za plaćanje
          </Label>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !(editedBill.dueDate ?? bill.dueDate) &&
                    "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {(editedBill.dueDate ?? bill.dueDate)
                  ? formatDate(editedBill.dueDate ?? bill.dueDate)
                  : "Odaberite datum"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={
                  (editedBill.dueDate ?? bill.dueDate)
                    ? new Date(editedBill.dueDate ?? bill.dueDate!)
                    : undefined
                }
                onSelect={(date) => onFieldChange({ dueDate: date ?? null })}
                disabled={(date) => date < new Date()}
              />
            </PopoverContent>
          </Popover>

          <div className="grid grid-cols-4 gap-1">
            <Button
              type="button"
              variant={activePreset === 14 ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDueDatePreset(14)}
              className="h-7 text-xs"
            >
              14d
            </Button>
            <Button
              type="button"
              variant={activePreset === 30 ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDueDatePreset(30)}
              className="h-7 text-xs"
            >
              30d
            </Button>
            <Button
              type="button"
              variant={activePreset === 60 ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDueDatePreset(60)}
              className="h-7 text-xs"
            >
              60d
            </Button>
            <Button
              type="button"
              variant={activePreset === 90 ? "secondary" : "outline"}
              size="sm"
              onClick={() => setDueDatePreset(90)}
              className="h-7 text-xs"
            >
              90d
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <h4 className="mb-3 text-sm font-medium">Tagovi</h4>
          <BillTagsManager
            currentTags={
              (editedBill.tags ?? bill.tags ?? []) as Array<{
                id: string;
                name: string;
                isSystem: boolean;
              }>
            }
            onTagsChange={(tags) => onFieldChange({ tags: tags as Tag[] })}
            isNewBill={isNewBill}
            bill={{ ...bill, ...editedBill } as DisplayableBill}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <StickyNote className="h-3 w-3" />
          Beleške
        </Label>
        <Textarea
          placeholder="Dodajte beleške..."
          rows={3}
          value={editedBill.notes ?? bill.notes ?? ""}
          onChange={(e) => onFieldChange({ notes: e.target.value })}
        />
      </div>

      <div className="space-y-4 border-t pt-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="useCustomDates"
            checked={useCustomDates}
            onCheckedChange={(checked: boolean) => setUseCustomDates(checked)}
          />
          <Label
            htmlFor="useCustomDates"
            className="flex cursor-pointer items-center gap-2 text-sm font-medium"
          >
            <History className="h-3 w-3" />
            Prilagodi datume kreiranja i skeniranja
          </Label>
        </div>

        {useCustomDates && (
          <div className="bg-muted/30 rounded-lg p-4">
            {bill.isManualEntry ? (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CalendarIcon className="h-3 w-3" />
                  Datum kreiranja računa
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !(editedBill.createdAt ?? bill.createdAt) &&
                          "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {(() => {
                        const date = editedBill.createdAt ?? bill.createdAt;
                        return date
                          ? formatDate(date, DATE_FORMATS.displayWithTime)
                          : "Odaberite datum";
                      })()}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={(() => {
                        const date = editedBill.createdAt ?? bill.createdAt;
                        return date ? new Date(date) : undefined;
                      })()}
                      onSelect={(date) =>
                        onFieldChange({ createdAt: date ?? new Date() })
                      }
                    />
                  </PopoverContent>
                </Popover>
              </div>
            ) : (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CalendarIcon className="h-3 w-3" />
                  Datum skeniranja QR koda
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !(editedBill.scannedAt ?? bill.scannedAt) &&
                          "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {(editedBill.scannedAt ?? bill.scannedAt)
                        ? formatDate(editedBill.scannedAt ?? bill.scannedAt, DATE_FORMATS.displayWithTime)
                        : "Odaberite datum"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={
                        (editedBill.scannedAt ?? bill.scannedAt)
                          ? new Date(editedBill.scannedAt ?? bill.scannedAt!)
                          : undefined
                      }
                      onSelect={(date) => {
                        onFieldChange({ scannedAt: date });
                        onFieldChange({ createdAt: date });
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
