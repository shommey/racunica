import { Search, CalendarIcon } from 'lucide-react';
import { formatDate, DATE_FORMATS } from "@/lib/utils";

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { BillsTagsDisplay } from '@/components/tags/bills-tags-display';
import { useBillsParams } from '@/hooks/use-bills-params';
import { useTagsStore } from '@/stores/use-tags-store';

export function BillsFilters() {
  const { params, dateRange, tagIds, actions } = useBillsParams();
  const { tags: availableTags } = useTagsStore();

  const selectedTags = availableTags.filter(tag => tagIds.includes(tag.id));

  const handleTagClick = (tag: { id: string }) => {
    const isSelected = tagIds.includes(tag.id);
    if (isSelected) {
      actions.setTagFilter(tagIds.filter(id => id !== tag.id));
    } else {
      actions.setTagFilter([...tagIds, tag.id]);
    }
  };
  return (
    <div className="mb-6 space-y-4">
      {availableTags.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Filtriraj po tagovima:</div>
          <BillsTagsDisplay
            tags={availableTags}
            selectedTags={selectedTags}
            onTagClick={handleTagClick}
            size="sm"
            initialDisplayCount={5}
            expandable={true}
          />
        </div>
      )}
      
      <div className="flex flex-col gap-4 sm:flex-row">
      <div className="relative flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
        <Input
          placeholder="Pretraži račune..."
          value={params.search}
          onChange={(e) => actions.setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Select value={params.status} onValueChange={actions.setStatus}>
        <SelectTrigger className="w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Svi</SelectItem>
          <SelectItem value="PENDING">Neplaćeni</SelectItem>
          <SelectItem value="PAID">Plaćeno</SelectItem>
          <SelectItem value="ARCHIVED">Arhivirano</SelectItem>
        </SelectContent>
      </Select>

      {params.view === 'grid' && (
        <Select
          value={`${params.sortBy}:${params.sortOrder}`}
          onValueChange={(value) => {
            const [newSortBy, newSortOrder] = value.split(":") as [
              "createdAt" | "scannedAt" | "amount" | "dueDate",
              "asc" | "desc",
            ];
            actions.setSort(newSortBy, newSortOrder);
          }}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt:desc">Najnoviji</SelectItem>
            <SelectItem value="createdAt:asc">Najstariji</SelectItem>
            <SelectItem value="scannedAt:desc">Po datumu skeniranja</SelectItem>
            <SelectItem value="amount:desc">Iznos (veći)</SelectItem>
            <SelectItem value="amount:asc">Iznos (manji)</SelectItem>
            <SelectItem value="dueDate:asc">Rok plaćanja</SelectItem>
          </SelectContent>
        </Select>
      )}

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-[180px] justify-start text-left font-normal"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {formatDate(dateRange.from, DATE_FORMATS.compactShort)} -{" "}
                  {formatDate(dateRange.to, DATE_FORMATS.compactShort)}
                </>
              ) : (
                formatDate(dateRange.from, DATE_FORMATS.compact)
              )
            ) : (
              <span>Izaberi datum</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="space-y-2 border-b p-3">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={actions.thisMonth}
              >
                Ovaj mesec
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={actions.previousMonth}
              >
                Prethodni mesec
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={actions.clearDateRange}
              >
                Poništi
              </Button>
            </div>
          </div>
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={actions.setDateRange}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
      </div>
    </div>
  );
}