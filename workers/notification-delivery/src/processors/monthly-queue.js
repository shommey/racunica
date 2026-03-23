import webPush from 'web-push';
import { pool } from '../db.js';
import { workerConfig } from '../config.js';
import {
  categorizeNotificationFailure,
  generateErrorMessage,
  shouldCleanupSubscription
} from '../utils/notification-helpers.js';

webPush.setVapidDetails(
  `mailto:${workerConfig.webPush.email}`,
  workerConfig.webPush.publicKey,
  workerConfig.webPush.privateKey
);

/**
 * Process monthly reminder notifications
 * Logic: Send notification, if successful reschedule for next month, if failed increment attempts and retry later
 * Implements exponential backoff using attempts and lastAttempt fields
 */
export async function processMonthlyQueue() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1);

  const client = await pool.connect();
  let sent = 0;
  let failed = 0;

  try {
    const { retryDelayMinutes } = workerConfig.worker;
    const notificationQuery = `
      SELECT
        id, title, body, data, attempts, "scheduledFor", "notifyAtMonthDay", "userId"
      FROM "NotificationQueue"
      WHERE
        status = 'PENDING'
        AND category = 'MONTHLY_REMINDER'
        AND "scheduledFor" <= $1
        AND attempts < $2
        AND (
          attempts = 0 OR
          "lastAttempt" IS NULL OR
          (attempts = 1 AND "lastAttempt" + make_interval(mins => $3) <= NOW()) OR
          (attempts = 2 AND "lastAttempt" + make_interval(mins => $4) <= NOW()) OR
          (attempts >= 3 AND "lastAttempt" + make_interval(mins => $5) <= NOW())
        )
      ORDER BY "scheduledFor" ASC
      LIMIT $6
    `;

    const notificationResult = await client.query(notificationQuery, [
      endOfToday,
      workerConfig.worker.maxRetryAttempts,
      retryDelayMinutes[1],
      retryDelayMinutes[2],
      retryDelayMinutes.default,
      workerConfig.worker.batchSize
    ]);
    const notifications = notificationResult.rows;

    if (notifications.length === 0) {
      return { processed: 0, sent: 0, failed: 0 };
    }

    console.log(`Processing ${notifications.length} monthly reminder notifications...`);

    for (const notification of notifications) {
      try {
        if (notification.notifyAtMonthDay) {
          const todayDay = now.getDate();
          if (todayDay !== notification.notifyAtMonthDay) {
            // Skip this notification, it's not the right day
            continue;
          }
        }

        const subscriptionQuery = `
          SELECT id, endpoint, p256dh, auth
          FROM "PushSubscription" 
          WHERE "userId" = $1 AND "isActive" = true
        `;
        const subscriptionResult = await client.query(subscriptionQuery, [notification.userId]);
        const subscriptions = subscriptionResult.rows;
        let success = false;
        
        if (subscriptions.length > 0) {
          const results = await Promise.allSettled(
            subscriptions.map(async (subscription) => {
              try {
                await webPush.sendNotification(
                  {
                    endpoint: subscription.endpoint,
                    keys: {
                      p256dh: subscription.p256dh,
                      auth: subscription.auth,
                    },
                  },
                  JSON.stringify({
                    title: notification.title,
                    body: notification.body,
                    data: {
                      ...(notification.data || {}),
                      timestamp: Date.now(),
                    },
                    actions: [
                      {
                        action: 'view_bills',
                        title: 'Pogledaj račune',
                      }
                    ],
                  })
                );
                return { success: true, subscriptionId: subscription.id };
              } catch (error) {
                const errorCategory = categorizeNotificationFailure(error, 1);

                if (shouldCleanupSubscription(errorCategory)) {
                  await client.query(
                    `UPDATE "PushSubscription" SET "isActive" = false, "updatedAt" = $1 WHERE id = $2`,
                    [now, subscription.id]
                  );
                  console.log(`Deactivated expired subscription ${subscription.id} (${errorCategory})`);
                } else {
                  console.log(`Push notification failed for subscription ${subscription.id}: ${errorCategory} - ${error.message}`);
                }
                return { success: false, subscriptionId: subscription.id, error, errorCategory };
              }
            })
          );
          
          success = results.some(result => result.status === 'fulfilled' && result.value.success);
        }

        if (success) {
          const nextMonth = new Date(now);
          nextMonth.setMonth(nextMonth.getMonth() + 1);
          
          const targetDay = notification.notifyAtMonthDay || workerConfig.worker.defaultMonthlyDay;
          nextMonth.setDate(targetDay);
          nextMonth.setHours(workerConfig.worker.defaultMonthlyHour, 0, 0, 0);

          await client.query(
            `UPDATE "NotificationQueue" 
             SET "scheduledFor" = $1, attempts = 0, "lastAttempt" = $2, "sentAt" = $3 
             WHERE id = $4`,
            [nextMonth, now, now, notification.id]
          );
          sent++;
        } else {
          const newAttempts = notification.attempts + 1;

          const failedResults = results.filter(result =>
            result.status === 'fulfilled' && !result.value.success
          );
          const lastError = failedResults.length > 0 ? failedResults[0].value.error : null;
          const errorCategory = categorizeNotificationFailure(lastError, subscriptions.length);
          const errorMessage = generateErrorMessage(lastError, errorCategory, subscriptions.length);

          if (newAttempts >= workerConfig.worker.maxRetryAttempts) {
            await client.query(
              `UPDATE "NotificationQueue"
               SET status = 'FAILED', attempts = $1, "lastAttempt" = $2, "errorMessage" = $3
               WHERE id = $4`,
              [newAttempts, now, errorMessage, notification.id]
            );
          } else {
            await client.query(
              `UPDATE "NotificationQueue"
               SET attempts = $1, "lastAttempt" = $2
               WHERE id = $3`,
              [newAttempts, now, notification.id]
            );
          }
          failed++;
        }
      } catch (error) {
        console.error(`Failed to process monthly notification ${notification.id}:`, error);

        const newAttempts = notification.attempts + 1;
        const errorCategory = categorizeNotificationFailure(error, 0);
        const errorMessage = generateErrorMessage(error, errorCategory, 0);

        if (newAttempts >= workerConfig.worker.maxRetryAttempts) {
          await client.query(
            `UPDATE "NotificationQueue"
             SET status = 'FAILED', attempts = $1, "lastAttempt" = $2, "errorMessage" = $3
             WHERE id = $4`,
            [newAttempts, now, errorMessage, notification.id]
          );
        } else {
          await client.query(
            `UPDATE "NotificationQueue"
             SET attempts = $1, "lastAttempt" = $2
             WHERE id = $3`,
            [newAttempts, now, notification.id]
          );
        }
        failed++;
      }
    }

    console.log(`Monthly notifications: ${sent} sent, ${failed} failed`);
    return { processed: notifications.length, sent, failed };

  } finally {
    client.release();
  }
}