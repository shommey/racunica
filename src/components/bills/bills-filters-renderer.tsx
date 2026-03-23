"use client";

import { useState, useEffect } from "react";
import { BillsFilters } from "@/components/bills/bills-filters";
import { BillsFiltersMobile } from "@/components/bills/bills-filters-mobile";

export function BillsFiltersRenderer() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile ? <BillsFiltersMobile /> : <BillsFilters />;
}
