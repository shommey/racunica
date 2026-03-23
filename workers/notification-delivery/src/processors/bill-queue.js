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
 * Process bill reminder notifications
 * Logic: Send notification, if successful delete from queue, if failed increment attempts and retry later
 * Implements exponential backoff using attempts and lastAttempt fields
 */
export async function processBillQueue() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1);

  const client = await pool.connect();
  let sent = 0;
  let failed = 0;

  try {
    // Get bill notifications due for processing with exponential backoff
    const { retryDelayMinutes } = workerConfig.worker;
    const notificationQuery = `
      SELECT
        id, title, body, data, attempts, "scheduledFor", "userId"
      FROM "NotificationQueue"
      WHERE
        status = 'PENDING'
        AND category = 'BILL_REMINDER'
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

    console.log(`Processing ${notifications.length} bill reminder notifications...`);

    for (const notification of notifications) {
      try {
        const subscriptionQuery = `
          SELECT id, endpoint, p256dh, auth
          FROM "PushSubscription" 
          WHERE "userId" = $1 AND "isActive" = true
        `;
        const subscriptionResult = await client.query(subscriptionQuery, [notification.userId]);
        const subscriptions = subscriptionResult.rows;
        
        // Debug: console.log(`User ${notification.userId} has ${subscriptions.length} active subscriptions`);
        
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

                // Handle expired/invalid subscriptions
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
          await client.query(`DELETE FROM "NotificationQueue" WHERE id = $1`, [notification.id]);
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
        console.error(`Failed to process bill notification ${notification.id}:`, error);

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

    console.log(`Bill notifications: ${sent} sent, ${failed} failed`);
    return { processed: notifications.length, sent, failed };

  } finally {
    client.release();
  }
}