import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { createTRPCRouter, protectedProcedure, nonDemoProcedure } from "@/server/api/trpc";
import {
  queueMonthlyReminder,
  removeQueuedNotifications,
} from "@/lib/notifications/push-notifications-server";
import { DEMO_USER_ID } from "@/lib/utils";
import { env } from "@/env";

const createPushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  p256dh: z.string(),
  auth: z.string(),
  userAgent: z.string().optional(),
});

const updateNotificationSettingsSchema = z.object({
  enablePushNotifications: z.boolean().optional(),
  enableBillReminders: z.boolean().optional(),
  billReminderDays: z.number().min(0).max(30).optional(),
  monthlyReminders: z.boolean().optional(),
  notifyAtMonthDay: z.number().min(1).max(31).nullable().optional(),
});

export const pushNotificationRouter = createTRPCRouter({
  subscribe: nonDemoProcedure
    .input(createPushSubscriptionSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.session.user.id;

        const subscription = await ctx.db.pushSubscription.upsert({
          where: { endpoint: input.endpoint },
          update: {
            userId,
            p256dh: input.p256dh,
            auth: input.auth,
            userAgent: input.userAgent,
            isActive: true,
          },
          create: {
            userId,
            endpoint: input.endpoint,
            p256dh: input.p256dh,
            auth: input.auth,
            userAgent: input.userAgent,
            isActive: true,
          },
        });

        try {
          await ctx.db.notificationSettings.upsert({
            where: { userId },
            update: {
              enablePushNotifications: true,
            },
            create: {
              userId,
              enablePushNotifications: true,
              enableBillReminders: true,
              billReminderDays: 3,
              monthlyReminders: true,
              notifyAtMonthDay: null,
            },
          });
        } catch (error) {
          console.error("Failed to create notification settings:", error);
        }

        return subscription;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create push subscription",
          cause: error,
        });
      }
    }),

  unsubscribe: nonDemoProcedure
    .input(z.object({ endpoint: z.string().url() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.session.user.id;

        const subscription = await ctx.db.pushSubscription.findUnique({
          where: { endpoint: input.endpoint },
        });

        if (!subscription || subscription.userId !== userId) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Subscription not found",
          });
        }

        await ctx.db.pushSubscription.update({
          where: { endpoint: input.endpoint },
          data: { isActive: false },
        });

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to unsubscribe",
          cause: error,
        });
      }
    }),

  getSubscriptions: protectedProcedure.query(({ ctx }) => {
    return ctx.db.pushSubscription.findMany({
      where: { userId: ctx.session.user.id, isActive: true },
      select: { id: true, endpoint: true, userAgent: true, createdAt: true },
    });
  }),

  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const settings = await ctx.db.notificationSettings.findUnique({
      where: { userId },
    });

    if (settings) return settings;

    if (userId === DEMO_USER_ID) {
      return {
        userId,
        enablePushNotifications: false,
        enableBillReminders: true,
        billReminderDays: 3,
        monthlyReminders: true,
        notifyAtMonthDay: null,
      };
    }

    return ctx.db.notificationSettings.create({
      data: {
        userId,
        enablePushNotifications: false,
        enableBillReminders: true,
        billReminderDays: 3,
        monthlyReminders: true,
        notifyAtMonthDay: null,
      },
    });
  }),

  updateSettings: nonDemoProcedure
    .input(updateNotificationSettingsSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.session.user.id;

        const currentSettings = await ctx.db.notificationSettings.findUnique({
          where: { userId },
        });

        const updatedSettings = await ctx.db.notificationSettings.upsert({
          where: { userId },
          update: input,
          create: {
            userId,
            ...input,
          },
        });

        if (
          input.monthlyReminders !== undefined ||
          input.notifyAtMonthDay !== undefined
        ) {
          const finalMonthlyReminders =
            input.monthlyReminders ?? currentSettings?.monthlyReminders ?? true;
          const finalNotifyAtMonthDay =
            input.notifyAtMonthDay ??
            currentSettings?.notifyAtMonthDay ??
            undefined;

          if (
            finalMonthlyReminders &&
            updatedSettings.enablePushNotifications
          ) {
            await removeQueuedNotifications(userId, "MONTHLY_REMINDER");
            await queueMonthlyReminder(userId, finalNotifyAtMonthDay);
          } else {
            await removeQueuedNotifications(userId, "MONTHLY_REMINDER");
          }
        }

        return updatedSettings;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update notification settings",
          cause: error,
        });
      }
    }),

  sendTestNotification: nonDemoProcedure
    .input(
      z.object({
        message: z
          .string()
          .optional()
          .default("Test notifikacija iz Računi aplikacije"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (process.env.NODE_ENV === "production") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Test notifications not available in production",
        });
      }

      try {
        const userId = ctx.session.user.id;
        const subscriptions = await ctx.db.pushSubscription.findMany({
          where: {
            userId,
            isActive: true,
          },
        });

        if (subscriptions.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "No active push subscriptions found",
          });
        }

        const webPush = await import("web-push");
        webPush.default.setVapidDetails(
          `mailto:${env.WEB_PUSH_EMAIL}`,
          env.NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY,
          env.WEB_PUSH_PRIVATE_KEY,
        );

        const notificationPayload = JSON.stringify({
          title: "Računi - Test",
          body: input.message,
          icon: "/icon-192.png",
          badge: "/icon-96.png",
          data: {
            type: "test",
            timestamp: Date.now(),
          },
        });

        const sendPromises = subscriptions.map(async (subscription) => {
          try {
            await webPush.default.sendNotification(
              {
                endpoint: subscription.endpoint,
                keys: {
                  p256dh: subscription.p256dh,
                  auth: subscription.auth,
                },
              },
              notificationPayload,
            );
            return { success: true, subscriptionId: subscription.id };
          } catch (error) {
            return { success: false, subscriptionId: subscription.id, error };
          }
        });

        const results = await Promise.all(sendPromises);

        return {
          sent: results.filter((r) => r.success).length,
          failed: results.filter((r) => !r.success).length,
          results,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send test notification",
          cause: error,
        });
      }
    }),
});
