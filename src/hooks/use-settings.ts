import { useState, useEffect, useCallback } from "react";
import { useSettingsStore } from "@/stores/use-settings-store";
import { api } from "@/trpc/react";
import {
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  getCurrentPushSubscription,
  extractSubscriptionData,
  initializePushNotifications,
} from "@/lib/notifications/push-notifications-client";
import type {
  UseSettingsReturn,
  PushState,
  NotificationSettings,
} from "@/types/settings";
import { defaultNotificationSettings } from "@/types/settings";

export const useSettings = (): UseSettingsReturn => {
  const storeSettings = useSettingsStore(
    (state) => state.settings?.notifications,
  );
  const isInitialized = useSettingsStore((state) => state.isInitialized);
  const setNotificationSettings = useSettingsStore(
    (state) => state.setNotificationSettings,
  );

  const [pushState, setPushState] = useState<PushState>({
    isSupported: false,
    permission: "default",
    isSubscribed: false,
    isLoading: true,
  });

  const [error, setError] = useState<string | null>(null);

  const { data: serverSettings, isLoading: isLoadingSettings } =
    api.pushNotification.getSettings.useQuery(undefined, {
      enabled: !isInitialized,
    });

  useEffect(() => {
    if (serverSettings && !isInitialized) {
      setNotificationSettings({ ...serverSettings });
    }
  }, [serverSettings, isInitialized, setNotificationSettings]);

  const updateMutation = api.pushNotification.updateSettings.useMutation({
    onSuccess: (updatedSettings) => {
      setNotificationSettings({ ...updatedSettings });
      setError(null);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const createSubscription = api.pushNotification.subscribe.useMutation({
    onError: (err) => {
      setError(`Failed to create subscription: ${err.message}`);
    },
  });

  const removeSubscription = api.pushNotification.unsubscribe.useMutation({
    onError: (err) => {
      setError(`Failed to remove subscription: ${err.message}`);
    },
  });

  const sendTestMutation =
    api.pushNotification.sendTestNotification.useMutation({
      onError: (err) => {
        setError(`Failed to send test notification: ${err.message}`);
      },
    });

  useEffect(() => {
    const initPush = async () => {
      try {
        const { supported, permission, subscription } =
          await initializePushNotifications();
        setPushState({
          isSupported: supported,
          permission,
          isSubscribed: !!subscription,
          isLoading: false,
        });
      } catch {
        setPushState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    void initPush();
  }, []);

  // Actions
  const enablePushNotifications = useCallback(async () => {
    if (!pushState.isSupported) {
      setError("Push notifications are not supported in your browser");
      return;
    }

    setPushState((prev) => ({ ...prev, isLoading: true }));
    setError(null);

    try {
      const subscription = await subscribeToPushNotifications();
      const subscriptionData = extractSubscriptionData(subscription);

      await createSubscription.mutateAsync({
        ...subscriptionData,
        userAgent: navigator.userAgent,
      });

      setPushState((prev) => ({
        ...prev,
        isSubscribed: true,
        permission: "granted",
        isLoading: false,
      }));
    } catch (err) {
      setError("Failed to enable push notifications");
      setPushState((prev) => ({ ...prev, isLoading: false }));
      throw err;
    }
  }, [pushState.isSupported, createSubscription]);

  const disablePushNotifications = useCallback(async () => {
    setPushState((prev) => ({ ...prev, isLoading: true }));
    setError(null);

    try {
      const subscription = await getCurrentPushSubscription();
      if (subscription) {
        await removeSubscription.mutateAsync({
          endpoint: subscription.endpoint,
        });
        await unsubscribeFromPushNotifications();
      }

      setPushState((prev) => ({
        ...prev,
        isSubscribed: false,
        isLoading: false,
      }));
    } catch (err) {
      setError("Failed to disable push notifications");
      setPushState((prev) => ({ ...prev, isLoading: false }));
      throw err;
    }
  }, [removeSubscription]);

  const updateNotificationSettings = useCallback(
    async (updates: Partial<NotificationSettings>) => {
      setError(null);
      await updateMutation.mutateAsync(updates);
    },
    [updateMutation],
  );

  const sendTestNotification = useCallback(
    async (message: string) => {
      if (!pushState.isSubscribed) {
        throw new Error("You must be subscribed to notifications to send a test");
      }

      setError(null);
      await sendTestMutation.mutateAsync({ message });
    },
    [pushState.isSubscribed, sendTestMutation],
  );

  // Get current settings (prioritize store, fallback to server, then defaults)
  const getCurrentSettings = (): NotificationSettings => {
    if (storeSettings) {
      return storeSettings;
    }

    if (serverSettings) {
      return { ...serverSettings };
    }

    return defaultNotificationSettings;
  };

  const currentSettings = getCurrentSettings();

  return {
    notificationSettings: currentSettings,
    updateNotificationSettings,
    pushState,
    enablePushNotifications,
    disablePushNotifications,
    sendTestNotification,
    isLoading: isLoadingSettings || pushState.isLoading,
    isUpdating: updateMutation.isPending,
    error,
  };
};
