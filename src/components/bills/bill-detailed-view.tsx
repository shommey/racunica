"use client";

import React, { useState, useRef, useEffect } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BillDetailedSkeleton } from "@/components/skeletons/bill-detailed-skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { type DisplayableBill } from "@/types/bill";
import { api } from "@/trpc/react";
import {
  BillDetailedContent,
  type BillDetailedContentRef,
} from "@/components/bills/bill-detailed-content";
import { useIsMobile } from "@/hooks/use-is-mobile";

export interface BillDetailedViewProps {
  bill?: DisplayableBill | null; // For new bills (creation)
  billId?: string | null; // For existing bills (editing)
  isOpen: boolean;
  onClose: () => void;
  isNewBill?: boolean;
  onBillSaved?: () => void;
}

export function BillDetailedView({
  bill: propBill,
  billId,
  isOpen,
  onClose,
  isNewBill = false,
  onBillSaved,
}: BillDetailedViewProps) {
  const isMobile = useIsMobile(768);
  const [canSave, setCanSave] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const contentRef = useRef<BillDetailedContentRef>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePopState = (event: PopStateEvent) => {
      event.preventDefault();
      onClose();
    };

    window.history.pushState({ modalOpen: true }, "");

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      const state = window.history.state as { modalOpen?: boolean } | null;
      if (state?.modalOpen) {
        window.history.back();
      }
    };
  }, [isOpen, onClose]);

  const {
    data: fetchedBill,
    isLoading,
    error,
  } = api.utilityBill.getById.useQuery(
    { id: billId! },
    { enabled: !!billId && isOpen && !isNewBill },
  );

  const bill = propBill ?? fetchedBill;

  const handleSave = async () => {
    await contentRef.current?.save();
  };

  const handleStateChange = (state: {
    canSave: boolean;
    hasChanges: boolean;
    isLoading: boolean;
  }) => {
    setCanSave(state.canSave);
    setHasChanges(state.hasChanges);
    setIsSaving(state.isLoading);
  };

  if (!isNewBill && isLoading) {
    if (isMobile) {
      return (
        <Drawer open={isOpen} onOpenChange={onClose}>
          <DrawerContent className="max-h-[90vh]">
            <DrawerHeader>
              <DrawerTitle>Učitavanje računa...</DrawerTitle>
            </DrawerHeader>
            <div className="overflow-auto px-4">
              <BillDetailedSkeleton />
            </div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="outline">Zatvori</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      );
    }

    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-auto">
          <DialogHeader>
            <DialogTitle>Učitavanje računa...</DialogTitle>
          </DialogHeader>
          <BillDetailedSkeleton />
        </DialogContent>
      </Dialog>
    );
  }

  if (!isNewBill && (error || !bill)) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-auto">
          <DialogHeader>
            <DialogTitle>Greška</DialogTitle>
          </DialogHeader>
          <div className="flex h-32 items-center justify-center">
            <div className="text-red-600">
              Nije moguće učitati podatke o računu.
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isNewBill && !propBill) {
    return null;
  }

  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={onClose}>
        <DrawerContent className="max-h-[90vh]">
          <DrawerHeader>
            <DrawerTitle>Detalji računa</DrawerTitle>
            <DrawerDescription>
              Pregledajte i uredite informacije o računu
            </DrawerDescription>
          </DrawerHeader>
          <div className="overflow-auto px-4">
            <BillDetailedContent
              ref={contentRef}
              bill={bill}
              isNewBill={isNewBill}
              onBillSaved={onBillSaved}
              onStateChange={handleStateChange}
            />
          </div>
          <DrawerFooter>
            <div className="flex gap-2">
              {hasChanges && (
                <Button
                  onClick={handleSave}
                  disabled={!canSave || isSaving}
                  className="flex-1"
                >
                  {isSaving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isSaving ? "Čuva..." : "Sačuvaj"}
                </Button>
              )}
              <DrawerClose asChild>
                <Button
                  variant="outline"
                  className={hasChanges ? "flex-1" : "w-full"}
                >
                  {hasChanges ? "Otkaži" : "Zatvori"}
                </Button>
              </DrawerClose>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-auto">
        <DialogHeader>
          <DialogTitle>Detalji računa</DialogTitle>
          <DialogDescription>
            Pregledajte i uredite informacije o računu
          </DialogDescription>
        </DialogHeader>
        <BillDetailedContent
          ref={contentRef}
          bill={bill}
          isNewBill={isNewBill}
          onBillSaved={onBillSaved}
          onStateChange={handleStateChange}
        />
        {hasChanges && (
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Otkaži
            </Button>
            <Button onClick={handleSave} disabled={!canSave || isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? "Čuva..." : "Sačuvaj"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
