"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ChevronsUpDown, X, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTagsStore } from "@/stores/use-tags-store";
import { useTagMutations } from "@/hooks/use-tag-mutations";
import { generateUtilityBillTags } from "@/lib/bill";
import { toast } from "sonner";
import type { DisplayableBill } from "@/types/bill";
import type { PaymentType } from "@/types/nbs-qr";

interface BillTagsManagerProps {
  currentTags: Array<{ id: string; name: string; isSystem: boolean }>;
  onTagsChange: (
    tags: Array<{ id: string; name: string; isSystem: boolean }>,
  ) => void;
  disabled?: boolean;
  isNewBill: boolean;
  bill?: DisplayableBill;
}

export function BillTagsManager({
  currentTags = [],
  onTagsChange,
  disabled = false,
  isNewBill,
  bill,
}: BillTagsManagerProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const { tags } = useTagsStore();
  const { createTag, isLoading: isCreatingTag } = useTagMutations();

  useEffect(() => {
    if (isNewBill && bill?.recipientName && currentTags.length === 0) {
      const autoTags = generateUtilityBillTags(
        { recipientName: bill.recipientName, paymentType: bill.paymentType as PaymentType, amount: Number(bill.amount) },
        tags,
      );
      if (autoTags.length > 0) {
        onTagsChange(autoTags);
      }
    }
  }, [isNewBill, bill, currentTags.length, tags, onTagsChange]);

  const availableTags = useMemo(() => {
    const currentTagIds = new Set(currentTags.map((tag) => tag.id));
    return tags.filter((tag) => !currentTagIds.has(tag.id));
  }, [tags, currentTags]);

  const filteredTags = useMemo(() => {
    if (!searchValue.trim()) return availableTags;

    const searchLower = searchValue.toLowerCase().trim();
    return availableTags.filter((tag) =>
      tag.name.toLowerCase().includes(searchLower),
    );
  }, [availableTags, searchValue]);

  const canCreateNewTag = useMemo(() => {
    if (!searchValue.trim()) return false;

    const searchLower = searchValue.toLowerCase().trim();
    return !tags.some((tag) => tag.name.toLowerCase() === searchLower);
  }, [searchValue, tags]);

  const handleRemoveTag = (tagId: string) => {
    if (disabled) return;
    const updatedTags = currentTags.filter((tag) => tag.id !== tagId);
    onTagsChange(updatedTags);
  };

  const handleSelectTag = (tag: {
    id: string;
    name: string;
    isSystem: boolean;
  }) => {
    if (disabled) return;
    const updatedTags = [...currentTags, tag];
    onTagsChange(updatedTags);
    setOpen(false);
  };

  const handleCreateTag = async () => {
    if (disabled || !canCreateNewTag || !searchValue.trim()) return;

    try {
      const newTag = await createTag.mutateAsync({
        name: searchValue.toLowerCase().trim(),
      });

      handleSelectTag(newTag);
      setSearchValue("");
    } catch {
      toast.error("Kreiranje taga nije uspelo");
    }
  };

  return (
    <div className="space-y-3">
      {currentTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {currentTags.map((tag) => (
            <Badge
              key={tag.id}
              variant={tag.isSystem ? "secondary" : "outline"}
              className="flex items-center gap-1 px-2 py-1 text-sm"
            >
              <span>{tag.name}</span>
              {!disabled && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-destructive hover:text-destructive-foreground h-auto w-auto rounded-full p-0.5"
                  onClick={() => handleRemoveTag(tag.id)}
                  type="button"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </Badge>
          ))}
        </div>
      )}

      {!disabled && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="text-muted-foreground w-full justify-between"
              disabled={isCreatingTag}
            >
              Dodaj tagove...
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[250px] p-0"
            align="start"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Pretraži tagove..."
                value={searchValue}
                onValueChange={setSearchValue}
                className="border-none focus:border-none active:border-none"
              />
              <CommandList>
                {filteredTags.length > 0 && (
                  <CommandGroup heading="Dostupni tagovi">
                    {filteredTags.map((tag) => (
                      <CommandItem
                        key={tag.id}
                        value={tag.name}
                        onSelect={() => handleSelectTag(tag)}
                      >
                        <div className="flex w-full items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span>{tag.name}</span>
                          </div>
                          <Plus className="h-4 w-4" />
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                {searchValue.trim() && (
                  <CommandGroup heading="Akcije">
                    {canCreateNewTag && (
                      <CommandItem
                        onSelect={handleCreateTag}
                        disabled={isCreatingTag}
                      >
                        <div className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          {isCreatingTag
                            ? "Kreiranje..."
                            : `Kreiraj "${searchValue}"`}
                        </div>
                      </CommandItem>
                    )}
                  </CommandGroup>
                )}
                <CommandEmpty>
                  {searchValue.trim()
                    ? "Nema rezultata."
                    : "Počni da kucaš za pretragu tagova..."}
                </CommandEmpty>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
