"use client";
import React, { useEffect, useRef, useState } from "react";
import QRCodeStyling, { type Options } from "qr-code-styling";
import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface NbsIpsQrRendererProps {
  rawQrData: string;
}

function toUtf8Bytes(str: string): string {
  return Array.from(new TextEncoder().encode(str))
    .map((b) => String.fromCharCode(b))
    .join("");
}

export function NbsIpsQrRenderer({ rawQrData }: NbsIpsQrRendererProps) {
  const [qrCode, setQrCode] = useState<QRCodeStyling>();
  const ref = useRef<HTMLDivElement>(null);

  const qrData = toUtf8Bytes(rawQrData);

  const options: Options = {
    width: 280,
    height: 280,
    type: "canvas",
    data: qrData,
    margin: 10,
    qrOptions: {
      typeNumber: 0,
      mode: "Byte",
      errorCorrectionLevel: "Q",
    },
    dotsOptions: {
      color: "#222222",
    },
    backgroundOptions: {
      color: "#ffffff",
    },
  };

  useEffect(() => {
    const qr = new QRCodeStyling(options);
    setQrCode(qr);
  }, []);

  useEffect(() => {
    if (ref.current && qrCode) {
      ref.current.innerHTML = "";
      qrCode.append(ref.current);
    }
  }, [qrCode]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-70 max-w-full">
        <div ref={ref} className="flex justify-center" />
      </div>
      <div className="flex items-center justify-center gap-2">
        <p className="text-sm font-medium">NBS IPS QR</p>
        <Popover>
          <PopoverTrigger asChild>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              <Info size={16} />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <p className="text-sm">
              Pre plaćanja proverite podatke o plaćanju jer je ovaj QR
              regenerisan koristeći originalne QR podatke.
            </p>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
