import { Skeleton } from "@/components/ui/skeleton";

export function BillDetailedSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-9 w-9 rounded-lg bg-muted" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4 bg-muted" />
          <Skeleton className="h-4 w-1/2 bg-muted/70" />
        </div>
        <div className="text-right space-y-2">
          <Skeleton className="h-6 w-24 ml-auto bg-muted" />
          <Skeleton className="h-6 w-16 ml-auto rounded-full bg-muted/70" />
        </div>
      </div>

      <Skeleton className="h-px w-full bg-border" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-1/3 bg-muted/70" />
            <Skeleton className="h-9 w-full bg-muted" />
          </div>
        ))}
      </div>

      <Skeleton className="h-px w-full bg-border" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-1/4 bg-muted/70" />
            <Skeleton className="h-9 w-full bg-muted" />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Skeleton className="h-9 flex-1 bg-muted" />
        <Skeleton className="h-9 w-20 bg-muted/70" />
      </div>

      <Skeleton className="h-px w-full bg-border" />

      <div className="space-y-2">
        <Skeleton className="h-4 w-2/3 bg-muted/70" />
        <Skeleton className="h-4 w-1/2 bg-muted/70" />
      </div>
    </div>
  );
}