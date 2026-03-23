"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Camera, Upload, AlertCircle, X, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useQrScanner } from "@/hooks/use-qr-scanner";
import { type ParsedBillData } from "@/lib/nbs-qr-parser";

export interface QrScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (data: ParsedBillData) => void;
}

export function QrScanner({ isOpen, onClose, onScanSuccess }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const {
    isScanning,
    isLoading,
    error,
    permissionDenied,
    permissionGranted,
    devices,
    selectedDeviceId,
    requestPermission,
    startScanning,
    stopScanning,
    switchCamera,
    scanFromFile,
    hasCamera,
  } = useQrScanner({
    onScanSuccess: (data) => {
      onScanSuccess(data);
      onClose();
    },
    onScanError: (errorMessage) => {
      setScanError(errorMessage);
    },
  });

  useEffect(() => {
    if (isOpen) {
      void requestPermission();
    }
  }, [isOpen, requestPermission]);

  useEffect(() => {
    if (
      isOpen &&
      permissionGranted &&
      videoRef.current &&
      hasCamera &&
      !isScanning &&
      !isLoading
    ) {
      void startScanning(videoRef.current);
    }

    if (!isOpen && isScanning) {
      stopScanning();
    }
  }, [
    isOpen,
    permissionGranted,
    hasCamera,
    isScanning,
    isLoading,
    startScanning,
    stopScanning,
  ]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const result = await scanFromFile(file);
    if (result.success) {
      onScanSuccess(result.data);
      onClose();
    } else {
      setScanError(result.error.message ?? "Failed to scan file");
    }

    event.target.value = "";
  };

  const handleVideoTap = useCallback(async () => {
    if (videoRef.current?.srcObject) {
      try {
        const stream = videoRef.current.srcObject as MediaStream;
        const videoTrack = stream.getVideoTracks()[0];

        if (
          videoTrack &&
          "applyConstraints" in videoTrack &&
          videoTrack.readyState === "live"
        ) {
          await videoTrack.applyConstraints({
            focusMode: "single-shot",
          } as MediaTrackConstraints);

          setTimeout(() => {
            try {
              if (videoTrack.readyState === "live") {
                void videoTrack.applyConstraints({
                  focusMode: "continuous",
                } as MediaTrackConstraints);
              }
            } catch {}
          }, 500);
        }
      } catch {}
    }
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <Card className="max-h-[90vh] w-full max-w-lg overflow-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              QR Skener
            </CardTitle>
            <CardDescription>
              Skenirajte QR kod sa računa ili otpremite sliku
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {!permissionGranted && !permissionDenied && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-center">
              <Camera className="mx-auto mb-3 h-12 w-12 text-blue-600" />
              <h3 className="mb-2 font-medium text-blue-900">
                Potrebno je odobrenje kamere
              </h3>
              <p className="mb-4 text-sm text-blue-700">
                Da biste skenirali QR kod, molimo dozvolite pristup kameri.
              </p>
              <Button
                onClick={() => void requestPermission()}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? "Zahteva odobrenje..." : "Odobri pristup kameri"}
              </Button>
            </div>
          )}

          {permissionDenied && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
              <AlertCircle className="mx-auto mb-3 h-12 w-12 text-red-600" />
              <h3 className="mb-2 font-medium text-red-900">
                Kamera nije dostupna
              </h3>
              <p className="mb-4 text-sm text-red-700">
                Kamera nije pronađena ili pristup nije dozvoljen. Proverite da
                li je kamera priključena i da li je pristup odobren u
                podešavanjima browsera.
              </p>
              <Button
                variant="outline"
                onClick={() => void requestPermission()}
                className="border-red-300 text-red-700 hover:bg-red-50"
              >
                Pokušaj ponovo
              </Button>
            </div>
          )}

          {error && !permissionDenied && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Greška</span>
              </div>
              <p className="mt-1 text-sm text-red-600">{error}</p>
            </div>
          )}

          {scanError && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3">
              <div className="flex items-center gap-2 text-yellow-800">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">QR kod nije valjan</span>
              </div>
              <p className="mt-1 text-sm text-yellow-600">{scanError}</p>
            </div>
          )}

          {permissionGranted && hasCamera && (
            <div className="relative">
              <video
                ref={videoRef}
                className="h-64 w-full cursor-pointer rounded-lg bg-black object-cover"
                autoPlay
                muted
                playsInline
                onClick={handleVideoTap}
                title="Tapni za fokusiranje kamere"
              />

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-56 w-56 rounded-lg border-2 border-white/60">
                  <div className="absolute inset-2 overflow-hidden rounded-md">
                    <div
                      className="absolute h-0.5 w-full animate-pulse bg-green-400"
                      style={{
                        animation: "scan-line 2s linear infinite",
                        background:
                          "linear-gradient(90deg, transparent, #22c55e, transparent)",
                      }}
                    ></div>
                  </div>

                  <div className="absolute top-0 left-0 h-8 w-8 rounded-tl-lg border-t-4 border-l-4 border-green-500"></div>
                  <div className="absolute top-0 right-0 h-8 w-8 rounded-tr-lg border-t-4 border-r-4 border-green-500"></div>
                  <div className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-green-500"></div>
                  <div className="absolute right-0 bottom-0 h-8 w-8 rounded-br-lg border-r-4 border-b-4 border-green-500"></div>
                </div>
              </div>

              {devices.length > 1 && (
                <div className="absolute top-2 right-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const currentIndex = devices.findIndex(
                        (d) => d.deviceId === selectedDeviceId,
                      );
                      const nextIndex = (currentIndex + 1) % devices.length;
                      const nextDevice = devices[nextIndex];
                      if (nextDevice) {
                        void switchCamera(nextDevice.deviceId);
                      }
                    }}
                    className="h-8 w-8 bg-black/50 p-0 text-white hover:bg-black/70"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-center text-white">
                    <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-b-2 border-white"></div>
                    <p className="text-sm">Učitava kamera...</p>
                  </div>
                </div>
              )}

              {isScanning && !isLoading && (
                <div className="absolute right-2 bottom-2 left-2">
                  <div className="rounded bg-black/60 px-2 py-1 text-center text-xs text-white">
                    Pozicionirajte QR kod u okvir • Tapni za fokus
                  </div>
                </div>
              )}
            </div>
          )}

          {
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-4">
              <div className="text-center">
                <Upload className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                <p className="mb-2 text-sm text-gray-600">
                  Ili otpremite sliku QR koda
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Izaberite sliku
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          }

          {permissionGranted && !hasCamera && !isLoading && (
            <div className="py-8 text-center">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-gray-400" />
              <p className="mb-4 text-gray-600">
                Kamera nije dostupna. Možete otpremiti sliku QR koda.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
