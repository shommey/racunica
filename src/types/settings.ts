import type { RouterOutputs } from "@/trpc/react";

export type NotificationSettings = Omit<
  RouterOutputs["pushNotification"]["getSettings"],
  "id" | "userId" | "createdAt" | "updatedAt"
>;

export interface UserSettings {
  notifications: NotificationSettings;
  // Future settings categories can be added here:
  // theme: ThemeSettings;
  // privacy: PrivacySettings;
  // etc.
}

export interface PushState {
  isSupported: boolean;
  permission: NotificationPermission | 'unsupported';
  isSubscribed: boolean;
  isLoading: boolean;
}

export interface SettingsStore {
  settings: UserSettings | null;
  isInitialized: boolean;

  // Actions
  initializeFromServer: (settings: NotificationSettings) => void;
  setNotificationSettings: (settings: NotificationSettings) => void;
  updateNotificationSettings: (updates: Partial<NotificationSettings>) => void;
  clearSettings: () => void;

  // Computed getters
  getNotificationSettings: () => NotificationSettings | null;
}

export interface UseSettingsReturn {
  // Notification Settings
  notificationSettings: NotificationSettings;
  updateNotificationSettings: (
    updates: Partial<NotificationSettings>,
  ) => Promise<void>;

  // Push Notification State
  pushState: PushState;

  // Actions
  enablePushNotifications: () => Promise<void>;
  disablePushNotifications: () => Promise<void>;
  sendTestNotification: (message: string) => Promise<void>;

  // Loading States
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
}

export const defaultNotificationSettings: NotificationSettings = {
  enablePushNotifications: false,
  enableBillReminders: true,
  billReminderDays: 3,
  monthlyReminders: true,
  notifyAtMonthDay: null,
};
