import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  SettingsStore,
  NotificationSettings,
  UserSettings,
} from "@/types/settings";
import { defaultNotificationSettings } from "@/types/settings";

export { defaultNotificationSettings };
export type { NotificationSettings, UserSettings };

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      settings: null,
      isInitialized: false,

      // Actions
      initializeFromServer: (notificationSettings: NotificationSettings) => {
        set({
          settings: {
            notifications: notificationSettings,
          } as UserSettings,
          isInitialized: true,
        });
      },

      setNotificationSettings: (notificationSettings: NotificationSettings) => {
        set((state) => ({
          settings: {
            ...state.settings,
            notifications: notificationSettings,
          } as UserSettings,
          isInitialized: true,
        }));
      },

      updateNotificationSettings: (updates: Partial<NotificationSettings>) => {
        set((state) => {
          const currentNotifications =
            state.settings?.notifications ?? defaultNotificationSettings;
          const updatedNotifications = { ...currentNotifications, ...updates };

          return {
            settings: {
              ...state.settings,
              notifications: updatedNotifications,
            } as UserSettings,
            isInitialized: true,
          };
        });
      },

      clearSettings: () => {
        set({
          settings: null,
          isInitialized: false,
        });
      },

      // Computed getters
      getNotificationSettings: () => {
        const state = get();
        return state.settings?.notifications ?? null;
      },
    }),
    {
      name: "user-settings-storage",
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        settings: state.settings,
      }),

      onRehydrateStorage: () => (state) => {
        if (state?.settings) {
          state.isInitialized = true;
        }
      },
    },
  ),
);
