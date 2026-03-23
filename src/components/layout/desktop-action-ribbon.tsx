"use client";

import Link from "next/link";
import { ScanLine, PenTool, List, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBillCreationFlow } from "@/hooks/use-bill-creation-flow";
import { QrScanner } from "@/components/qr-scanner";
import { BillDetailedView } from "@/components/bills/bill-detailed-view";

export function DesktopActionRibbon() {
  const {
    startQrScan,
    startManualEntry,
    handleScanSuccess,
    handleCloseScanner,
    handleCloseBillView,
    handleBillSaved,
    showScanner,
    showBillView,
    currentBill,
  } = useBillCreationFlow();

  return (
    <>
      <div className="border-border bg-muted/30 hidden border-b lg:block">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-4 py-3">
            <Button
              onClick={startQrScan}
              size="sm"
              className="gap-2 font-medium shadow-sm hover:cursor-pointer"
            >
              <ScanLine className="h-4 w-4" />
              Skeniraj QR kod
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={startManualEntry}
              className="gap-2 hover:cursor-pointer"
            >
              <PenTool className="h-4 w-4" />
              Ručni Unos
            </Button>

            <Button variant="outline" size="sm" asChild className="gap-2">
              <Link href="/bill-browser">
                <List className="h-4 w-4" />
                Svi Računi
              </Link>
            </Button>

            <Button variant="ghost" size="sm" asChild className="gap-2">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                Podešavanja
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <QrScanner
        isOpen={showScanner}
        onClose={handleCloseScanner}
        onScanSuccess={handleScanSuccess}
      />

      <BillDetailedView
        bill={currentBill}
        isOpen={showBillView}
        onClose={handleCloseBillView}
        isNewBill={true}
        onBillSaved={handleBillSaved}
      />
    </>
  );
}
