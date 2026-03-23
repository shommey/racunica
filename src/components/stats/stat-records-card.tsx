import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type LucideIcon } from "lucide-react";

export interface StatRecord {
  key: string;
  value: string | number | React.ReactNode;
  valueClassName?: string;
  badge?: {
    text: string | number;
    variant?: "default" | "secondary" | "destructive" | "outline";
  };
}

interface StatRecordsCardProps {
  title: string;
  records: StatRecord[];
  icon?: LucideIcon;
  className?: string;
  maxVisibleRecords?: number;
  emptyStateText?: string;
}

export function StatRecordsCard({
  title,
  records,
  icon: Icon,
  className,
  maxVisibleRecords,
  emptyStateText = "No data available",
}: StatRecordsCardProps) {
  const visibleRecords = maxVisibleRecords
    ? records.slice(0, maxVisibleRecords)
    : records;

  return (
    <Card className={cn("@container/records-card", className)}>
      <CardHeader>
        <CardTitle className="flex items-center text-base font-semibold">
          {Icon && (
            <div className="bg-muted/50 rounded-md p-1.5">
              <Icon className="text-muted-foreground h-4 w-4" />
            </div>
          )}
          {title}
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-0">
        {records.length === 0 ? (
          <div className="text-muted-foreground py-2 text-center text-sm">
            {emptyStateText}
          </div>
        ) : (
          <div className="space-y-2">
            {visibleRecords.map((record) => (
              <div
                key={record.key}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="text-muted-foreground flex-1 truncate">
                  {record.key}
                </span>
                <div className="flex flex-shrink-0 items-center gap-2">
                  <span className={cn("font-mono", record.valueClassName)}>
                    {record.value}
                  </span>
                  {record.badge && (
                    <Badge
                      variant={record.badge.variant ?? "secondary"}
                      className="text-xs"
                    >
                      {record.badge.text}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
