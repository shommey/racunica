import { Search, SlidersHorizontal, X } from "lucide-react";
import { formatDate, DATE_FORMATS } from "@/lib/utils";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { type BillStatus } from "@/types/nbs-qr";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Calendar } from "@/components/ui/calendar";
import { BillsTagsDisplay } from "@/components/tags/bills-tags-display";
import { useBillsParams } from "@/hooks/use-bills-params";
import { useTagsStore } from "@/stores/use-tags-store";

export function BillsFiltersMobile() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { params, dateRange, tagIds, actions } = useBillsParams();
  const { tags: availableTags } = useTagsStore();

  const selectedTags = availableTags.filter((tag) => tagIds.includes(tag.id));

  const handleTagClick = (tag: { id: string }) => {
    const isSelected = tagIds.includes(tag.id);
    if (isSelected) {
      actions.setTagFilter(tagIds.filter((id) => id !== tag.id));
    } else {
      actions.setTagFilter([...tagIds, tag.id]);
    }
  };

  const activeFiltersCount = [
    params.status !== "all" ? 1 : 0,
    dateRange?.from ? 1 : 0,
    tagIds.length > 0 ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const StatusOptions = [
    { value: "all", label: "Svi" },
    { value: "PENDING", label: "Neplaćeni" },
    { value: "PAID", label: "Plaćeno" },
    { value: "ARCHIVED", label: "Arhivirano" },
  ];

  const SortOptions = [
    { value: "createdAt:desc", label: "Najnoviji" },
    { value: "createdAt:asc", label: "Najstariji" },
    { value: "scannedAt:desc", label: "Po datumu skeniranja" },
    { value: "amount:desc", label: "Iznos (veći)" },
    { value: "amount:asc", label: "Iznos (manji)" },
    { value: "dueDate:asc", label: "Rok plaćanja" },
  ];

  return (
    <div className="mb-6 space-y-4">
      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
        <Input
          placeholder="Pretraži račune..."
          value={params.search}
          onChange={(e) => actions.setSearch(e.target.value)}
          className="pr-12 pl-9"
        />

        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2 p-0"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFiltersCount > 0 && (
                <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-xs">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="w-[350px] px-0">
            <SheetHeader className="flex-row items-center justify-between px-6 pb-0">
              <SheetTitle className="text-lg font-semibold">Filteri</SheetTitle>
              <SheetClose asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close filters</span>
                </Button>
              </SheetClose>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <Accordion type="multiple" className="space-y-0">
                {availableTags.length > 0 && (
                  <AccordionItem value="tags" className="border-b">
                    <AccordionTrigger className="py-4 text-sm font-medium">
                      Tagovi
                      {tagIds.length > 0 && (
                        <span className="bg-primary text-primary-foreground ml-2 rounded-full px-2 py-0.5 text-xs">
                          {tagIds.length}
                        </span>
                      )}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <BillsTagsDisplay
                        tags={availableTags}
                        selectedTags={selectedTags}
                        onTagClick={handleTagClick}
                        size="sm"
                        initialDisplayCount={10}
                        expandable={true}
                      />
                    </AccordionContent>
                  </AccordionItem>
                )}

                <AccordionItem value="status" className="border-b">
                  <AccordionTrigger className="py-4 text-sm font-medium">
                    Status
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="space-y-2">
                      {StatusOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() =>
                            actions.setStatus(option.value as BillStatus)
                          }
                          className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                            params.status === option.value
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {params.view === "grid" && (
                  <AccordionItem value="sort" className="border-b">
                    <AccordionTrigger className="py-4 text-sm font-medium">
                      Sortiraj
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <div className="space-y-2">
                        {SortOptions.map((option) => (
                          <button
                            key={option.value}
                            onClick={() => {
                              const [newSortBy, newSortOrder] =
                                option.value.split(":") as [
                                  (
                                    | "createdAt"
                                    | "scannedAt"
                                    | "amount"
                                    | "dueDate"
                                  ),
                                  "asc" | "desc",
                                ];
                              actions.setSort(newSortBy, newSortOrder);
                            }}
                            className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                              `${params.sortBy}:${params.sortOrder}` ===
                              option.value
                                ? "bg-primary text-primary-foreground"
                                : "hover:bg-muted"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )}

                <AccordionItem value="date" className="border-b">
                  <AccordionTrigger className="py-4 text-sm font-medium">
                    Datum
                    {dateRange?.from && (
                      <span className="bg-primary text-primary-foreground ml-2 rounded-full px-2 py-0.5 text-xs">
                        1
                      </span>
                    )}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={actions.thisMonth}
                          className="h-8 text-xs"
                        >
                          Ovaj mesec
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={actions.previousMonth}
                          className="h-8 text-xs"
                        >
                          Prošli mesec
                        </Button>
                      </div>

                      <div className="bg-muted rounded-md p-3">
                        <div className="text-muted-foreground mb-1 text-xs">
                          Izabrani period:
                        </div>
                        <div className="text-sm">
                          {dateRange?.from ? (
                            dateRange.to ? (
                              <>
                                {formatDate(dateRange.from, DATE_FORMATS.compact)} -{" "}
                                {formatDate(dateRange.to, DATE_FORMATS.compact)}
                              </>
                            ) : (
                              formatDate(dateRange.from, DATE_FORMATS.compact)
                            )
                          ) : (
                            <span className="text-muted-foreground">
                              Bez ograničenja
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <Calendar
                          mode="range"
                          selected={dateRange}
                          onSelect={actions.setDateRange}
                          numberOfMonths={1}
                          className="rounded-md border"
                        />
                      </div>

                      {dateRange?.from && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={actions.clearDateRange}
                          className="w-full text-xs"
                        >
                          Poništi izbor datuma
                        </Button>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
