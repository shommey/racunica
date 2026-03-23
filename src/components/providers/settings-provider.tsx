"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/stores/use-settings-store";
import { api } from "@/trpc/react";
import { defaultNotificationSettings } from "@/types/settings";

interface SettingsProviderProps {
  children: React.ReactNode;
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  const { isInitialized, initializeFromServer } = useSettingsStore();

  const { data: serverSettings, error } =
    api.pushNotification.getSettings.useQuery(undefined, {
      enabled: !isInitialized,
      retry: false,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    });

  useEffect(() => {
    if (!isInitialized) {
      if (serverSettings) {
        const notificationSettings = { ...serverSettings };
        initializeFromServer(notificationSettings);
      } else if (error) {
        initializeFromServer(defaultNotificationSettings);
      }
    }
  }, [serverSettings, error, isInitialized, initializeFromServer]);

  return <>{children}</>;
}
