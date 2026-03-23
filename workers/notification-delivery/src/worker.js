import cron from 'node-cron';
import { processBillQueue } from './processors/bill-queue.js';
import { processMonthlyQueue } from './processors/monthly-queue.js';
import { processCleanup } from './processors/cleanup.js';
import { pool } from './db.js';
import { workerConfig } from './config.js';

console.log('Racunica Notification Delivery Worker Starting...');
console.log(`Environment: ${workerConfig.env}`);

try {
  const client = await pool.connect();
  await client.query('SELECT NOW()');
  client.release();
  console.log('Database connection successful');
} catch (error) {
  console.error( 'Database connection failed:', error);
  process.exit(1);
}

cron.schedule(workerConfig.worker.billReminderCron, async () => {
  try {
    console.log('Processing bill reminder queue...');
    const billResults = await processBillQueue();
    if (billResults.processed > 0) {
      console.log(`Bills processed: ${billResults.processed}, sent: ${billResults.sent}, failed: ${billResults.failed}`);
    }
  } catch (error) {
    console.error('Error processing bill queue:', error);
  }
});

cron.schedule(workerConfig.worker.monthlyReminderCron, async () => {
  try {
    console.log('Processing monthly reminder queue...');
    const monthlyResults = await processMonthlyQueue();
    if (monthlyResults.processed > 0) {
      console.log(`Monthly processed: ${monthlyResults.processed}, sent: ${monthlyResults.sent}, failed: ${monthlyResults.failed}`);
    }
  } catch (error) {
    console.error('Error processing monthly queue:', error);
  }
});

cron.schedule('0 2 * * *', async () => {
  try {
    console.log('Running cleanup process...');
    const cleanupResults = await processCleanup();
    if (cleanupResults.cleanedNotifications > 0 || cleanupResults.cleanedSubscriptions > 0) {
      console.log(`Cleanup completed: ${cleanupResults.cleanedNotifications} notifications, ${cleanupResults.cleanedSubscriptions} subscriptions`);
    } else {
      console.log('Cleanup completed: no records to clean');
    }
  } catch (error) {
    console.error('Error during cleanup process:', error);
  }
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, shutting down gracefully...');
  await pool.end();
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

console.log('Notification Delivery Worker is running!');
console.log(`Bill reminders scheduled: "${workerConfig.worker.billReminderCron}"`);
console.log(`Monthly reminders scheduled: "${workerConfig.worker.monthlyReminderCron}"`);
console.log('Cleanup scheduled: "0 2 * * *" (daily at 2 AM)');
console.log('Press Ctrl+C to stop');

setInterval(() => {
  const now = new Date();
  if (now.getMinutes() === 0 && now.getSeconds() < 5) {
    console.log(`Worker heartbeat: ${now.toISOString()}`);
  }
}, 5000);