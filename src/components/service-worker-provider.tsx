"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "@/lib/notifications/push-notifications-client";

export function ServiceWorkerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const registerSW = async () => {
      if (typeof window !== "undefined" && "serviceWorker" in navigator) {
        try {
          await registerServiceWorker();
        } catch (error) {
          console.error("Service worker registration failed:", error);
        }
      }
    };

    // Register service worker after the component mounts
    void registerSW();
  }, []);

  return <>{children}</>;
}
