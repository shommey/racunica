"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ScanLine, List, Settings, PenTool } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBillCreationFlow } from "@/hooks/use-bill-creation-flow";
import { QrScanner } from "@/components/qr-scanner";
import { BillDetailedView } from "@/components/bills/bill-detailed-view";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  action?: () => void;
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems: NavItem[] = [
    {
      id: "home",
      label: "Početna",
      icon: Home,
      href: "/bills",
    },
    {
      id: "manual",
      label: "Unos",
      icon: PenTool,
      action: startManualEntry,
    },
    {
      id: "scan",
      label: "Skeniraj",
      icon: ScanLine,
      action: startQrScan,
    },
    {
      id: "bills",
      label: "Računi",
      icon: List,
      href: "/bill-browser",
    },
    {
      id: "settings",
      label: "Podešavanja",
      icon: Settings,
      href: "/settings",
    },
  ];

  const isActiveRoute = (href: string) => {
    if (!mounted) return false;
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  if (!mounted) {
    return <div className="pb-safe-area-inset-bottom h-16 lg:hidden" />;
  }

  return (
    <>
      <nav className="bg-background/80 border-border/50 fixed right-0 bottom-0 left-0 z-40 border-t backdrop-blur-xl lg:hidden">
        <div className="relative">
          <div className="grid h-16 grid-cols-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.href ? isActiveRoute(item.href) : false;
              const isCenterAction = item.id === "scan";

              if (isCenterAction) {
                return (
                  <div
                    key={item.id}
                    className="relative flex items-center justify-center"
                  >
                    <button
                      onClick={item.action}
                      className={cn(
                        "bg-primary text-primary-foreground absolute -top-6 h-14 w-14 rounded-full",
                        "shadow-lg transition-transform duration-150 active:scale-95",
                        "flex items-center justify-center",
                        "ring-background ring-4",
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </button>
                    <span className="text-muted-foreground absolute top-9 text-xs font-medium">
                      {item.label}
                    </span>
                  </div>
                );
              }

              if (item.href) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      "flex h-full flex-col items-center justify-center px-1 transition-colors duration-200",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground active:text-foreground",
                    )}
                  >
                    <Icon className="mb-1 h-5 w-5" />
                    <span className="max-w-full truncate text-xs leading-none font-medium">
                      {item.label}
                    </span>
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  className={cn(
                    "flex h-full flex-col items-center justify-center px-1 transition-colors duration-200",
                    "text-muted-foreground active:text-foreground",
                  )}
                >
                  <Icon className="mb-1 h-5 w-5" />
                  <span className="max-w-full truncate text-xs leading-none font-medium">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="h-safe-area-inset-bottom" />
        </div>
      </nav>

      <div className="pb-safe-area-inset-bottom h-16 lg:hidden" />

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
