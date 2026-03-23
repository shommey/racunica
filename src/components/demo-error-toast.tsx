"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export function DemoErrorToast() {
  useEffect(() => {
    toast.error("Demo nalog trenutno nije dostupan. Pokušajte ponovo.");
  }, []);

  return null;
}
