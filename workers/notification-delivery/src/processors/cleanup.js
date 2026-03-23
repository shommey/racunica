import { pool } from '../db.js';
import { workerConfig } from '../config.js';

/**
 * Clean up old failed notifications and inactive subscriptions
 * This should be run periodically (e.g., daily) to prevent database bloat
 */
export async function processCleanup() {
  const now = new Date();
  const client = await pool.connect();

  let cleanedNotifications = 0;
  let cleanedSubscriptions = 0;

  try {
    const failedNotificationCutoff = new Date(now.getTime() - workerConfig.worker.failedNotificationRetentionDays * 24 * 60 * 60 * 1000);

    const cleanupNotificationsQuery = `
      DELETE FROM "NotificationQueue"
      WHERE
        status = 'FAILED'
        AND (
          "lastAttempt" < $1 OR
          (
            "lastAttempt" IS NULL
            AND "createdAt" < $1
          )
        )
    `;

    const notificationResult = await client.query(cleanupNotificationsQuery, [failedNotificationCutoff]);
    cleanedNotifications = notificationResult.rowCount || 0;

    const subscriptionCutoff = new Date(now.getTime() - workerConfig.worker.subscriptionCleanupDays * 24 * 60 * 60 * 1000);

    const cleanupSubscriptionsQuery = `
      DELETE FROM "PushSubscription"
      WHERE
        "isActive" = false
        AND "updatedAt" < $1
    `;

    const subscriptionResult = await client.query(cleanupSubscriptionsQuery, [subscriptionCutoff]);
    cleanedSubscriptions = subscriptionResult.rowCount || 0;

    if (cleanedNotifications > 0 || cleanedSubscriptions > 0) {
      console.log(`Cleanup completed: ${cleanedNotifications} failed notifications, ${cleanedSubscriptions} inactive subscriptions`);
    }

    return {
      cleanedNotifications,
      cleanedSubscriptions,
      completedAt: now
    };

  } catch (error) {
    console.error('Cleanup process failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

