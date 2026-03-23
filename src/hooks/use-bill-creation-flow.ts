"use client";

import { useState } from "react";
import { type PendingBill } from "@/types/nbs-qr";
import { type ParsedBillData } from "@/lib/nbs-qr-parser";

export function useBillCreationFlow() {
  const [showScanner, setShowScanner] = useState(false);
  const [showBillView, setShowBillView] = useState(false);
  const [currentBill, setCurrentBill] = useState<PendingBill | null>(null);

  const startQrScan = () => {
    setShowScanner(true);
  };

  const startManualEntry = () => {
    const emptyBill: PendingBill = {
      id: "temp-manual-" + Date.now(),
      paymentType: "PR", // Default payment
      recipientAccount: "",
      recipientName: "",
      amount: 0,
      currency: "RSD",
      payerInfo: null,
      paymentCode: null,
      purpose: null,
      referenceNumber: null,
      referenceModel: null,
      scannedAt: null, // Will be null for manual entries
      dueDate: null,
      status: "PENDING",
      notes: null,
      tags: [],
      isManualEntry: true,
      rawQrData: null,
    };

    setCurrentBill(emptyBill);
    setShowBillView(true);
  };

  const handleScanSuccess = (data: ParsedBillData) => {
    const pendingBill: PendingBill = {
      ...data,
      id: "temp-" + Date.now(),
      payerInfo: data.payerInfo ?? null,
      paymentCode: data.paymentCode ?? null,
      purpose: data.purpose ?? null,
      referenceNumber: data.referenceNumber ?? null,
      referenceModel: data.referenceModel ?? null,
      scannedAt: new Date(),
      dueDate: null,
      status: "PENDING",
      notes: null,
      tags: [],
      isManualEntry: false,
    };

    setCurrentBill(pendingBill);
    setShowScanner(false);
    setShowBillView(true);
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
  };

  const handleCloseBillView = () => {
    setShowBillView(false);
    setCurrentBill(null);
  };

  const handleBillSaved = () => {
    setShowBillView(false);
    setCurrentBill(null);
  };

  const resetFlow = () => {
    setShowScanner(false);
    setShowBillView(false);
    setCurrentBill(null);
  };

  return {
    // Actions
    startQrScan,
    startManualEntry,
    handleScanSuccess,
    handleCloseScanner,
    handleCloseBillView,
    handleBillSaved,
    resetFlow,

    // State
    showScanner,
    showBillView,
    currentBill,

    // Computed state
    isInFlow: showScanner || showBillView,
  };
}
