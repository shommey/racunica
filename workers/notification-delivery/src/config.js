import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, '../.env') });

console.log('Loading environment variables...');
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);

const batchSize = parseInt(process.env.BATCH_SIZE) || 100;
const maxRetryAttempts = parseInt(process.env.MAX_RETRY_ATTEMPTS) || 3;
const monthlyHour = parseInt(process.env.DEFAULT_MONTHLY_HOUR) || 10;
const monthlyDay = parseInt(process.env.DEFAULT_MONTHLY_DAY) || 15;

const retryDelayMinutes = {
  1: 15,  // 15 minutes after first failure
  2: 60,  // 1 hour after second failure
  3: 240, // 4 hours after third failure
  default: 240 // 4 hours for any subsequent failures
};

const failedNotificationRetentionDays = parseInt(process.env.FAILED_NOTIFICATION_RETENTION_DAYS) || 7;
const subscriptionCleanupDays = parseInt(process.env.SUBSCRIPTION_CLEANUP_DAYS) || 30;

// Parse cron schedules with defaults
const billReminderCron = process.env.BILL_REMINDER_CRON || '*/5 7-21 * * *';  // Every 5 minutes, 7 AM - 9 PM
const monthlyReminderCron = process.env.MONTHLY_REMINDER_CRON || '*/10 7-21 * * *'; // Every 10 minutes, 7 AM - 9 PM

// Validation
if (batchSize < 1 || batchSize > 1000) {
  console.warn(`BATCH_SIZE ${batchSize} outside recommended range (1-1000), using default 100`);
}
if (maxRetryAttempts < 1 || maxRetryAttempts > 10) {
  console.warn(`MAX_RETRY_ATTEMPTS ${maxRetryAttempts} outside recommended range (1-10), using default 3`);
}
if (monthlyHour < 0 || monthlyHour > 23) {
  console.warn(`DEFAULT_MONTHLY_HOUR ${monthlyHour} invalid (0-23), using default 10`);
}
if (monthlyDay < 1 || monthlyDay > 28) {
  console.warn(`DEFAULT_MONTHLY_DAY ${monthlyDay} invalid (1-28), using default 15`);
}

console.log('Worker configuration:');
console.log(`- Batch size: ${batchSize}`);
console.log(`- Max retry attempts: ${maxRetryAttempts}`);
console.log(`- Retry delays: 1st=${retryDelayMinutes[1]}min, 2nd=${retryDelayMinutes[2]}min, 3rd+=${retryDelayMinutes.default}min`);
console.log(`- Monthly notifications: Day ${monthlyDay} at ${monthlyHour}:00`);
console.log(`- Bill reminder cron: "${billReminderCron}"`);
console.log(`- Monthly reminder cron: "${monthlyReminderCron}"`);
console.log(`- Failed notification retention: ${failedNotificationRetentionDays} days`);
console.log(`- Subscription cleanup: ${subscriptionCleanupDays} days`);

const requiredEnvVars = [
  'DATABASE_URL',
  'WEB_PUSH_EMAIL',
  'WEB_PUSH_PUBLIC_KEY',
  'WEB_PUSH_PRIVATE_KEY'
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

export const workerConfig = {
  database: {
    url: process.env.DATABASE_URL,
  },
  webPush: {
    email: process.env.WEB_PUSH_EMAIL,
    publicKey: process.env.WEB_PUSH_PUBLIC_KEY,
    privateKey: process.env.WEB_PUSH_PRIVATE_KEY,
  },
  worker: {
    maxRetryAttempts: Math.max(1, Math.min(10, maxRetryAttempts)),
    batchSize: Math.max(1, Math.min(1000, batchSize)),
    defaultMonthlyHour: Math.max(0, Math.min(23, monthlyHour)),
    defaultMonthlyDay: Math.max(1, Math.min(28, monthlyDay)),
    billReminderCron,
    monthlyReminderCron,
    retryDelayMinutes,
    failedNotificationRetentionDays,
    subscriptionCleanupDays,
  },
  env: process.env.NODE_ENV || 'development',
};