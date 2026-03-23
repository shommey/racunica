import { db } from "@/server/db";
import { formatAmount } from "@/lib/bill";
import { type Prisma, type BillStatus } from "@prisma/client";

const NOTIFICATION_CONFIG = {
  MAX_RETRY_ATTEMPTS: 3,
  BATCH_SIZE: 100,
  DEFAULT_ICON: "/icon-192.png",
  DEFAULT_BADGE: "/icon-96.png",
  DEFAULT_REMINDER_HOUR: 9,
  DEFAULT_MONTHLY_HOUR: 10,
  DEFAULT_MONTHLY_DAY: 15,
  DEFAULT_REMINDER_DAYS: 3,
} as const;

const CATEGORY_DISPLAY_NAMES: Record<string, string> = {
  struja: "struju",
  gas: "gas",
  voda: "vodu",
  telekomunikacije: "telekomunikacije",
  grejanje: "grejanje",
  otpad: "odvoz smeća",
  "komunalne-usluge": "komunalne usluge",
  "objedinjeni-račun": "objedinjeni račun",
  obrazovanje: "obrazovanje",
  ostalo: "ostalo",
} as const;

export interface NotificationContent {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, unknown>;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
}

async function queueNotification(
  userId: string,
  content: NotificationContent,
  scheduledFor: Date = new Date(),
  category: "BILL_REMINDER" | "MONTHLY_REMINDER",
  notifyAtMonthDay?: number,
): Promise<void> {
  await db.notificationQueue.create({
    data: {
      userId,
      title: content.title,
      body: content.body,
      data: content.data as Prisma.InputJsonValue,
      scheduledFor,
      status: "PENDING",
      category,
      notifyAtMonthDay,
    },
  });
}

export async function queueBillReminder(
  userId: string,
  bill: {
    id: string;
    recipientName: string;
    amount: number;
    dueDate: Date;
    category: string;
  },
  reminderDays?: number,
): Promise<void> {
  try {
    let finalReminderDays = reminderDays;

    if (!finalReminderDays) {
      const notificationSettings = await db.notificationSettings.findUnique({
        where: { userId },
        select: { billReminderDays: true },
      });
      finalReminderDays =
        notificationSettings?.billReminderDays ??
        NOTIFICATION_CONFIG.DEFAULT_REMINDER_DAYS;
    }

    const reminderDate = new Date(bill.dueDate);
    reminderDate.setDate(reminderDate.getDate() - finalReminderDays);
    reminderDate.setHours(NOTIFICATION_CONFIG.DEFAULT_REMINDER_HOUR, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const reminderDateOnly = new Date(reminderDate);
    reminderDateOnly.setHours(0, 0, 0, 0);

    if (reminderDateOnly < today) {
      return;
    }

    const categoryName = CATEGORY_DISPLAY_NAMES[bill.category] ?? "račun";
    const amount = formatAmount(Number(bill.amount));

    const content: NotificationContent = {
      title: "Podsetnik za račun",
      body: `Račun za ${categoryName} (${amount}) dospeva za ${finalReminderDays} ${finalReminderDays === 1 ? "dan" : "dana"}`,
      data: {
        billId: bill.id,
      },
      actions: [
        {
          action: "view_bills",
          title: "Pogledaj račune",
        },
      ],
    };

    await queueNotification(userId, content, reminderDate, "BILL_REMINDER");
  } catch (error) {
    console.error("Failed to queue bill reminder:", error);
    // Don't throw error to avoid breaking bill creation
  }
}

export async function queueMonthlyReminder(
  userId: string,
  notifyAtMonthDay?: number,
): Promise<void> {
  try {
    const now = new Date();
    const notifyDate = new Date(now);

    const targetDay =
      notifyAtMonthDay ?? NOTIFICATION_CONFIG.DEFAULT_MONTHLY_DAY;
    notifyDate.setDate(targetDay);

    if (notifyDate < now) {
      notifyDate.setMonth(notifyDate.getMonth() + 1);
    }

    notifyDate.setHours(NOTIFICATION_CONFIG.DEFAULT_MONTHLY_HOUR, 0, 0, 0);

    const content: NotificationContent = {
      title: "Mesečni podsetnik",
      body: "Proverite svoje neplaćene račune",
      data: {},
      actions: [
        {
          action: "view_bills",
          title: "Pogledaj račune",
        },
      ],
    };

    await queueNotification(
      userId,
      content,
      notifyDate,
      "MONTHLY_REMINDER",
      notifyAtMonthDay,
    );
  } catch (error) {
    console.error("Failed to queue monthly reminder:", error);
  }
}

export async function shouldQueueBillReminder(
  userId: string,
  billStatus: BillStatus | undefined,
  dueDate: Date | null | undefined,
): Promise<{ shouldNotify: boolean; reminderDays: number | undefined }> {
  try {
    const settings = await db.notificationSettings.findUnique({
      where: { userId },
      select: {
        enablePushNotifications: true,
        enableBillReminders: true,
        billReminderDays: true,
      },
    });

    const hasRemindersEnabled =
      settings?.enablePushNotifications && settings?.enableBillReminders;

    const isPendingStatus =
      billStatus === "PENDING" || billStatus === undefined;

    if (!hasRemindersEnabled || !isPendingStatus || !dueDate) {
      return { shouldNotify: false, reminderDays: undefined };
    }

    return {
      shouldNotify: true,
      reminderDays:
        settings?.billReminderDays ?? NOTIFICATION_CONFIG.DEFAULT_REMINDER_DAYS,
    };
  } catch (error) {
    console.error("Failed to check notification settings:", error);
    return { shouldNotify: false, reminderDays: undefined };
  }
}

export async function removeQueuedNotifications(
  userId: string,
  category: "BILL_REMINDER" | "MONTHLY_REMINDER",
): Promise<void> {
  try {
    await db.notificationQueue.deleteMany({
      where: {
        userId,
        category,
      },
    });
  } catch (error) {
    console.error("Failed to remove queued notifications:", error);
  }
}

export async function removeBillReminders(
  userId: string,
  billId: string,
): Promise<void> {
  try {
    await db.notificationQueue.deleteMany({
      where: {
        userId,
        category: "BILL_REMINDER",
        status: "PENDING",
        data: {
          path: ["billId"],
          equals: billId,
        },
      },
    });
  } catch (error) {
    console.warn("Notification cleanup failed for bill:", error);
  }
}

