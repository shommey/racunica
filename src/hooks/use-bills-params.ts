import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { startOfMonth, endOfMonth } from "date-fns";
import { type DateRange } from "react-day-picker";
import { type BillStatus } from "@/types/nbs-qr";

type ViewMode = "grid" | "table";
type SortBy = "createdAt" | "scannedAt" | "amount" | "dueDate";
type SortOrder = "asc" | "desc";

const VALID_STATUSES = ["PENDING", "PAID", "OVERDUE", "ARCHIVED", "all"] as const;
const VALID_SORT_BY = ["createdAt", "scannedAt", "amount", "dueDate"] as const;
const VALID_SORT_ORDER = ["asc", "desc"] as const;
const VALID_VIEW = ["grid", "table"] as const;

function validateParam<T extends string>(
  value: string | null,
  validValues: readonly T[],
  defaultValue: NoInfer<T>,
): T {
  return value && (validValues as readonly string[]).includes(value)
    ? (value as T)
    : defaultValue;
}

const DEFAULTS = {
  search: "",
  status: "all" as const,
  sortBy: "createdAt" as const,
  sortOrder: "desc" as const,
  view: "grid" as const,
  page: "1",
  limit: "20",
  tags: "",
};

export function useBillsParams() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const getParams = useCallback(() => {
    return {
      search: searchParams.get("search") ?? DEFAULTS.search,
      status: validateParam(searchParams.get("status"), VALID_STATUSES, "all"),
      sortBy: validateParam(searchParams.get("sortBy"), VALID_SORT_BY, "createdAt"),
      sortOrder: validateParam(searchParams.get("sortOrder"), VALID_SORT_ORDER, "desc"),
      view: validateParam(searchParams.get("view"), VALID_VIEW, "grid"),
      page: parseInt(searchParams.get("page") ?? DEFAULTS.page),
      limit: parseInt(searchParams.get("limit") ?? DEFAULTS.limit),
      tags: searchParams.get("tags") ?? DEFAULTS.tags,
    };
  }, [searchParams]);

  const getTagIds = useCallback((): string[] => {
    const tagsParam = searchParams.get("tags");
    return tagsParam ? tagsParam.split(",").filter(Boolean) : [];
  }, [searchParams]);

  const getDateRange = useCallback((): DateRange | undefined => {
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    if (startDateParam && endDateParam) {
      return {
        from: new Date(startDateParam),
        to: new Date(endDateParam),
      };
    }
    return undefined;
  }, [searchParams]);

  const [localSearch, setLocalSearch] = useState(() => getParams().search);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() =>
    getDateRange(),
  );
  const [tagIds, setTagIds] = useState<string[]>(() => getTagIds());

  const params = getParams();

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const newParams = new URLSearchParams(searchParams);

      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          if (key === "startDate" || key === "endDate") {
            newParams.set(key, value);
          } else if (value !== DEFAULTS[key as keyof typeof DEFAULTS]) {
            newParams.set(key, value);
          } else {
            newParams.delete(key);
          }
        } else {
          newParams.delete(key);
        }
      });

      router.push(`?${newParams.toString()}`);
    },
    [searchParams, router],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== params.search) {
        updateParams({ search: localSearch || undefined, page: undefined });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, params.search, updateParams]);

  useEffect(() => {
    setLocalSearch(params.search);
    setDateRange(getDateRange());
    setTagIds(getTagIds());
  }, [params.search, getDateRange, getTagIds]);

  const actions = {
    setSearch: setLocalSearch,
    setStatus: (status: BillStatus | "all") => {
      updateParams({
        status: status === "all" ? undefined : status,
        page: undefined,
      });
    },
    setSort: (sortBy: SortBy, sortOrder: SortOrder) => {
      updateParams({ sortBy, sortOrder, page: undefined });
    },
    setView: (view: ViewMode) => {
      updateParams({ view: view === DEFAULTS.view ? undefined : view });
    },
    setPage: (page: number) => {
      updateParams({ page: page.toString() });
    },
    setLimit: (limit: number) => {
      updateParams({ limit: limit.toString(), page: undefined });
    },
    setDateRange: (newDateRange: DateRange | undefined) => {
      setDateRange(newDateRange);
      updateParams({
        startDate: newDateRange?.from?.toISOString(),
        endDate: newDateRange?.to?.toISOString(),
        page: undefined,
      });
    },
    setTagFilter: (newTagIds: string[]) => {
      setTagIds(newTagIds);
      updateParams({
        tags: newTagIds.length > 0 ? newTagIds.join(",") : undefined,
        page: undefined,
      });
    },
  };

  const dateActions = {
    thisMonth: () => {
      const now = new Date();
      const range = { from: startOfMonth(now), to: endOfMonth(now) };
      actions.setDateRange(range);
    },
    previousMonth: () => {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const range = {
        from: startOfMonth(lastMonth),
        to: endOfMonth(lastMonth),
      };
      actions.setDateRange(range);
    },
    clearDateRange: () => {
      actions.setDateRange(undefined);
    },
  };

  return {
    params: {
      ...params,
      search: localSearch,
    },
    dateRange,
    tagIds,
    actions: {
      ...actions,
      ...dateActions,
    },
  };
}
