"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  BrowserMultiFormatReader,
  type IScannerControls,
} from "@zxing/browser";
import { parseNbsQrCode, NbsQrParserError } from "@/lib/nbs-qr-parser";
import {
  type QrScanResult,
  type ScannerOptions,
} from "@/types/nbs-qr";

import { type ParsedBillData } from "@/lib/nbs-qr-parser";

export interface UseQrScannerOptions extends ScannerOptions {
  onScanSuccess?: (data: ParsedBillData) => void;
  onScanError?: (error: string) => void;
  debug?: boolean;
}

export interface UseQrScannerReturn {
  // State
  isScanning: boolean;
  isLoading: boolean;
  error: string | null;
  permissionDenied: boolean;
  permissionGranted: boolean;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string | null;

  // Actions
  requestPermission: () => Promise<boolean>;
  startScanning: (videoElement: HTMLVideoElement) => Promise<void>;
  stopScanning: () => void;
  switchCamera: (deviceId: string) => Promise<void>;
  scanFromFile: (file: File) => Promise<QrScanResult>;

  // Utils
  hasCamera: boolean;
  isMobile: boolean;
}

export function useQrScanner(
  options: UseQrScannerOptions = {},
): UseQrScannerReturn {
  const {
    onScanSuccess,
    onScanError,
    facingMode = "environment", // Default to back camera
  } = options;

  // State
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  // Refs
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const isInitialized = useRef(false);

  // Device detection
  const isMobile =
    typeof window !== "undefined" &&
    /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  const hasCamera = devices.length > 0;

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);
      setPermissionDenied(false);

      if ("permissions" in navigator) {
        const permission = await navigator.permissions.query({
          name: "camera" as PermissionName,
        });

        if (permission.state === "granted") {
          setPermissionGranted(true);
          setPermissionDenied(false);
          return true;
        }

        if (permission.state === "denied") {
          setPermissionDenied(true);
          setPermissionGranted(false);
          setError("Pristup kameri je odbačen u browser podešavanjima");
          return false;
        }
      }

      // Permission is 'prompt' or unknown - request it
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facingMode } },
      });

      // Permission granted - stop the stream immediately
      stream.getTracks().forEach((track) => track.stop());

      setPermissionGranted(true);
      setPermissionDenied(false);
      return true;
    } catch (err) {
      setPermissionDenied(true);
      setPermissionGranted(false);

      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError(
          "Pristup kameri je odbačen. Molimo omogućite u browser podešavanjima.",
        );
      } else {
        setError("Greška pri pristupanju kameri");
      }

      return false;
    } finally {
      setIsLoading(false);
    }
  }, [facingMode]);

  const initializeScanner = useCallback(async () => {
    if (isInitialized.current || !permissionGranted) return;

    try {
      setIsLoading(true);

      readerRef.current = new BrowserMultiFormatReader();

      const allVideoDevices =
        await BrowserMultiFormatReader.listVideoInputDevices();

      const videoDevices = isMobile
        ? allVideoDevices.filter(
            (device) =>
              device.label.toLowerCase().includes("back") ||
              device.label.toLowerCase().includes("rear") ||
              device.label.toLowerCase().includes("environment") ||
              (!device.label.toLowerCase().includes("front") &&
                !device.label.toLowerCase().includes("user")),
          )
        : allVideoDevices;

      setDevices(videoDevices.length > 0 ? videoDevices : allVideoDevices);

      let preferredDevice = videoDevices.find((device) =>
        device.label
          .toLowerCase()
          .includes(facingMode === "environment" ? "back" : "front"),
      );

      if (!preferredDevice && videoDevices.length > 0) {
        preferredDevice =
          facingMode === "environment"
            ? videoDevices[videoDevices.length - 1] // Last device is often back camera
            : videoDevices[0]; // First device is often front camera
      }

      if (preferredDevice) {
        setSelectedDeviceId(preferredDevice.deviceId);
      }

      isInitialized.current = true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to initialize scanner";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [facingMode, permissionGranted, isMobile]);

  const parseQrResult = useCallback((qrText: string): QrScanResult => {
    try {
      const parsedData = parseNbsQrCode(qrText);
      return {
        success: true,
        data: parsedData,
      };
    } catch (err) {
      const error =
        err instanceof NbsQrParserError
          ? {
              code: err.code,
              message: err.message,
              field: err.field,
            }
          : {
              code: "SCAN_ERROR" as const,
              message:
                err instanceof Error
                  ? err.message
                  : "Unknown error parsing QR code",
            };

      return {
        success: false,
        error,
      };
    }
  }, []);

  const startScanning = useCallback(
    async (videoElement: HTMLVideoElement) => {
      if (!readerRef.current || isScanning) return;

      try {
        setIsScanning(true);
        setError(null);
        setPermissionDenied(false);

        const constraints: MediaStreamConstraints = {
          video: selectedDeviceId
            ? {
                deviceId: { exact: selectedDeviceId },
                width: { ideal: 1920, min: 640 },
                height: { ideal: 1080, min: 480 },
                frameRate: { ideal: 30, min: 10 },
                aspectRatio: { ideal: 16 / 9 },
              }
            : {
                facingMode: { ideal: facingMode },
                width: { ideal: 1920, min: 640 },
                height: { ideal: 1080, min: 480 },
                frameRate: { ideal: 30, min: 10 },
                aspectRatio: { ideal: 16 / 9 },
              },
        };

        controlsRef.current = await readerRef.current.decodeFromConstraints(
          constraints,
          videoElement,
          (result, _controls) => {
            if (result) {
              const qrResult = parseQrResult(result.getText());

              if (qrResult.success) {
                onScanSuccess?.(qrResult.data);
              } else {
                onScanError?.(qrResult.error.message);
              }
            }
          },
        );
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to start scanning";
        setError(errorMessage);
        setIsScanning(false);

        if (
          errorMessage.includes("Permission denied") ||
          errorMessage.includes("NotAllowedError")
        ) {
          setPermissionDenied(true);
        }

        onScanError?.(errorMessage);
      }
    },
    [
      selectedDeviceId,
      facingMode,
      isScanning,
      parseQrResult,
      onScanSuccess,
      onScanError,
    ],
  );

  const stopScanning = useCallback(() => {
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch (err) {
        if (process.env.NODE_ENV === "development") {
          console.debug(
            "Scanner stop error (expected if already stopped):",
            err,
          );
        }
      }
      controlsRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const switchCamera = useCallback(
    async (deviceId: string) => {
      const wasScanning = isScanning;

      try {
        if (wasScanning) {
          stopScanning();
          await new Promise((resolve) => setTimeout(resolve, 300));
        }

        setSelectedDeviceId(deviceId);

        if (wasScanning) {
          const videoElement = document.querySelector("video");
          if (videoElement) {
            await startScanning(videoElement);
          }
        }
      } catch (err) {
        if (process.env.NODE_ENV === "development") {
          console.debug("Camera switch error, recovering:", err);
        }
        setIsScanning(false);
      }
    },
    [isScanning, stopScanning, startScanning],
  );

  const scanFromFile = useCallback(
    async (file: File): Promise<QrScanResult> => {
      if (!readerRef.current) {
        return {
          success: false,
          error: {
            code: "SCAN_ERROR",
            message: "Scanner not initialized",
          },
        };
      }

      try {
        const result = await readerRef.current.decodeFromImageUrl(
          URL.createObjectURL(file),
        );
        return parseQrResult(result.getText());
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to scan from file";

        return {
          success: false,
          error: {
            code: "SCAN_ERROR",
            message: errorMessage,
          },
        };
      }
    },
    [parseQrResult],
  );

  useEffect(() => {
    if (permissionGranted) {
      void initializeScanner();
    }
  }, [permissionGranted, initializeScanner]);

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);

  return {
    // State
    isScanning,
    isLoading,
    error,
    permissionDenied,
    permissionGranted,
    devices,
    selectedDeviceId,

    // Actions
    requestPermission,
    startScanning,
    stopScanning,
    switchCamera,
    scanFromFile,

    // Utils
    hasCamera,
    isMobile,
  };
}
