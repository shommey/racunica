"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface UtilityIconProps {
  category?: string | null;
  className?: string;
  size?: number;
}

// Map tag names to SVG files
const CATEGORY_SVG_MAP: Record<string, string> = {
  "struja": "/assets/utility-icons/electricity.svg",
  "gas": "/assets/utility-icons/gas.svg",
  "voda": "/assets/utility-icons/water.svg",
  "telekomunikacije": "/assets/utility-icons/telecom.svg",
  "grejanje": "/assets/utility-icons/heating.svg",
  "otpad": "/assets/utility-icons/waste.svg",
  "komunalne-usluge": "/assets/utility-icons/municipal.svg",
  "objedinjeni-račun": "/assets/utility-icons/unified.svg",
  "obrazovanje": "/assets/utility-icons/education.svg",
  "ostalo": "/assets/utility-icons/other.svg",
};

export function UtilityIcon({
  category,
  className,
  size = 24,
}: UtilityIconProps) {
  const categoryName = category ?? "ostalo";
  const svgPath = CATEGORY_SVG_MAP[categoryName];

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={svgPath}
      alt={`${categoryName} utility icon`}
      width={size}
      height={size}
      className={cn("flex-shrink-0", className)}
    />
  );
}
