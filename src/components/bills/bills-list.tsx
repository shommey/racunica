"use client";

import { Card, CardContent } from '@/components/ui/card';
import { BillCard } from '@/components/bills/bill-card';
import { type BillListItem } from '@/types/bill';

export interface BillsListProps {
  bills: BillListItem[];
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function BillsList({ 
  bills, 
  loading = false, 
  emptyMessage = 'Nema računa za prikaz.',
  className 
}: BillsListProps) {
  
  if (loading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className ?? ''}`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-muted rounded mb-2"></div>
              <div className="h-6 bg-muted rounded mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (bills.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-8">
          <div className="text-center text-muted-foreground">
            {emptyMessage}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className ?? ''}`}>
      {bills.map((bill) => (
        <BillCard key={bill.id} bill={bill} />
      ))}
    </div>
  );
}