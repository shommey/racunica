# Racunica Notification Delivery Worker

A standalone Node.js worker service responsible for processing and delivering push notifications for bill reminders and monthly reminders in the Racunica application.

## Architecture Overview

```
NextJS App → Database Queue ← Notification Worker
     ↓                             ↓
queueBillReminder()           processBillQueue()
queueMonthlyReminder()        processMonthlyQueue()
```

The worker operates independently from the main NextJS application, ensuring that notification delivery doesn't impact web application performance or availability.

## Business Logic

### Core Components

1. **Database Queue**: PostgreSQL-based notification queue system
2. **Raw SQL Processors**: Optimized notification processing with direct SQL queries
3. **Web Push Integration**: Browser push notification delivery via VAPID
4. **Cron Scheduling**: Automated periodic processing

### Worker Configuration

- **Bill Reminders**: Processed every 5 minutes (7 AM - 9 PM)
- **Monthly Reminders**: Processed every 10 minutes (7 AM - 9 PM)
- **Batch Size**: Configurable via `BATCH_SIZE` env var (default: 100)
- **Max Retry Attempts**: Configurable via `MAX_RETRY_ATTEMPTS` env var (default: 3)
- **Database Connection Pool**: 10 concurrent connections

## Notification Types

### 1. Bill Reminder Notifications

**Purpose**: Notify users X days before bill due date

**Lifecycle**:
1. **Queue**: NextJS app calls `queueBillReminder()` when bill is created with `shouldNotify=true`
2. **Schedule**: Notification scheduled for (due_date - reminder_days) at 9 AM
3. **Process**: Worker fetches notifications due today or overdue
4. **Send**: Deliver to all active push subscriptions for user
5. **Complete**: **DELETE** notification from queue (one-time notification)

**Business Rules**:
- Uses user's preferred reminder days (default: 3 days)
- Skips if reminder date has already passed
- Includes bill-specific data (amount, category, due date)
- Contains action buttons: "Pogledaj račun", "Svi računi"

### 2. Monthly Reminder Notifications

**Purpose**: Recurring monthly reminders to check unpaid bills

**Lifecycle**:
1. **Queue**: NextJS app calls `queueMonthlyReminder()` when monthly notifications enabled
2. **Schedule**: Notification scheduled for specific day of month (default: 15th) at 10 AM
3. **Process**: Worker fetches notifications due today
4. **Send**: Deliver to all active push subscriptions for user
5. **Complete**: **UPDATE** notification with next month's date (recurring notification)

**Business Rules**:
- Respects user's preferred monthly notification day
- Only processes on exact matching day of month
- Automatically reschedules for next month after successful delivery
- Resets attempt counter for each new month
- Contains action button: "Pogledaj račune"

## Processing Logic

### Database Queries

**Notification Selection**:
```sql
SELECT id, title, body, data, attempts, "scheduledFor", "userId"
FROM "NotificationQueue" 
WHERE 
  status = 'PENDING' 
  AND category = 'BILL_REMINDER'  -- or 'MONTHLY_REMINDER'
  AND "scheduledFor" <= [end_of_today]
  AND attempts < 3
ORDER BY "scheduledFor" ASC
LIMIT 100
```

**Subscription Lookup** (per notification):
```sql
SELECT id, endpoint, p256dh, auth
FROM "PushSubscription" 
WHERE "userId" = $1 AND "isActive" = true
```

### Delivery Process

1. **Fetch Notifications**: Get pending notifications due for delivery
2. **User Subscription Lookup**: Find active push subscriptions per user
3. **Parallel Push Delivery**: Send to all user's devices simultaneously using `Promise.allSettled`
4. **Success Evaluation**: Consider successful if ANY subscription succeeds
5. **Database Update**: Single transaction per notification based on outcome

## Edge Cases & Error Handling

### 1. No Active Push Subscriptions

**Scenario**: User has no active push subscriptions (uninstalled app, revoked permissions)

**Handling**:
- Mark notification as failed with error message: "No active push subscriptions"
- Increment attempt counter
- Retry up to max attempts (in case user re-enables notifications)
- After max attempts: Mark as FAILED permanently

### 2. Expired/Invalid Push Subscriptions

**Scenario**: Push service returns 410 (Gone) or 404 (Not Found)

**Handling**:
- **Automatically deactivate** the expired subscription in database
- **Continue processing** other subscriptions for the same user
- **Log deactivation** for monitoring
- If user has other active subscriptions, notification still succeeds

### 3. Push Service Temporary Failures

**Scenario**: Network issues, push service downtime (5xx errors)

**Handling**:
- **Increment attempt counter**
- **Retry** on next processing cycle
- **Preserve notification** for future attempts
- **Exponential backoff** through cron scheduling (5min → 10min intervals)

### 4. Partial Delivery Success

**Scenario**: User has 3 devices, push succeeds on 1 device, fails on 2 others

**Handling**:
- **Consider notification successful** (user received notification)
- **Deactivate failed subscriptions** if they returned 410/404
- **Complete notification lifecycle** (delete bill reminder or reschedule monthly)
- **Log partial failure** for monitoring

### 5. Database Connection Failures

**Scenario**: PostgreSQL connection issues during processing

**Handling**:
- **Connection pool retries** with timeouts
- **Graceful degradation**: Skip processing cycle if DB unavailable
- **Worker continues running** (doesn't crash)
- **Next cycle recovery** when DB connection restored

### 6. JSON Parsing Errors

**Scenario**: Corrupted notification data in database

**Handling**:
- **Fallback to empty object** for notification.data
- **Log error** with notification ID
- **Continue processing** (don't let one bad record stop the batch)
- **Manual cleanup** required for investigation

### 7. Web Push Library Failures

**Scenario**: web-push library throws unexpected errors

**Handling**:
- **Catch all exceptions** in push delivery
- **Increment attempt counter**
- **Log detailed error** information
- **Continue to next notification** in batch

### 8. VAPID Key Issues

**Scenario**: Invalid or expired VAPID keys

**Handling**:
- **Worker startup validation** checks all required environment variables
- **Immediate failure** if keys are missing/invalid
- **Exit with error code** for container orchestration restart
- **Configuration update required** to resolve

### 9. Clock Skew & Timezone Issues

**Scenario**: Server time doesn't match expected notification timing

**Handling**:
- **Date normalization** to start of day for comparisons
- **UTC timestamp storage** in database
- **Local time conversion** only for display
- **Overdue notification processing** catches delayed notifications

### 10. High Volume Processing

**Scenario**: Large number of notifications exceed processing capacity

**Handling**:
- **Batch limiting** (100 notifications per cycle)
- **Ordered processing** by scheduled date (oldest first)
- **Connection pooling** prevents database overload
- **Processing time monitoring** via logs

## Monitoring & Observability

### Key Metrics

- **Processing Rate**: Notifications processed per cycle
- **Success Rate**: Successful deliveries vs failures
- **Retry Rate**: Notifications requiring multiple attempts
- **Subscription Health**: Active vs inactive subscriptions

### Logging Output

```
Processing 5 bill reminder notifications...
Deactivated expired subscription cmf319sv70013dku7auqxab46
Push notification failed for subscription xyz123: Invalid endpoint
Bill notifications: 4 sent, 1 failed
```

### Health Indicators

- **Database connectivity**: Connection pool status
- **Environment validation**: Required variables present
- **VAPID configuration**: Keys properly configured
- **Cron execution**: Regular heartbeat logs

## Deployment Considerations

### Resource Requirements

- **Memory**: ~50MB baseline + ~5MB per 100 notifications
- **CPU**: Low utilization, spikes during processing cycles
- **Network**: Outbound HTTPS to push services (FCM, Mozilla, Apple)
- **Storage**: Minimal, logs only

### Environment Variables

**Required:**
```env
DATABASE_URL=postgresql://user:pass@host:port/db
WEB_PUSH_EMAIL=mailto:your-email@domain.com
WEB_PUSH_PUBLIC_KEY=your-vapid-public-key
WEB_PUSH_PRIVATE_KEY=your-vapid-private-key
```

**Optional Performance Tuning:**
```env
NODE_ENV=production
BATCH_SIZE=100                    # Notifications per processing cycle (1-1000)
MAX_RETRY_ATTEMPTS=3              # Retry attempts for failed notifications (1-10)
DEFAULT_MONTHLY_HOUR=10           # Hour for monthly notifications (0-23)
DEFAULT_MONTHLY_DAY=15            # Day of month for monthly notifications (1-28)
DEFAULT_ICON=/icon-192.png        # Notification icon path
DEFAULT_BADGE=/icon-96.png        # Notification badge path
```

### Scaling Considerations

- **Single Instance**: Recommended for current architecture
- **Database Locking**: Required for multiple worker instances
- **Queue Partitioning**: Consider for high-volume scenarios
- **Worker Specialization**: Separate bill/monthly workers possible

## Troubleshooting

### Common Issues

1. **No notifications sent**: Check VAPID keys and database connectivity
2. **Partial deliveries**: Review push subscription health
3. **High failure rates**: Investigate push service status
4. **Memory growth**: Monitor connection pool usage
5. **Processing delays**: Check database performance and batch sizes

### Debug Mode

Enable detailed logging by modifying processor files to uncomment debug statements:

```javascript
console.log(`User ${userId} has ${subscriptions.length} active subscriptions`);
```

### Manual Operations

**Force process queue**:
```bash
# Not recommended - let cron handle scheduling
node src/worker.js
```

**Check notification queue**:
```sql
SELECT category, status, COUNT(*) 
FROM "NotificationQueue" 
GROUP BY category, status;
```

## Integration Points

### NextJS Application

- **Queue Creation**: `queueBillReminder()`, `queueMonthlyReminder()`
- **Queue Management**: `removeQueuedNotifications()`
- **Shared Database**: Same PostgreSQL instance and schema
- **Independent Deployment**: Worker can restart without affecting web app

### Browser Service Worker

- **Action Handling**: `view_bill`, `view_bills` actions
- **Notification Display**: Title, body, icons, action buttons
- **User Interaction**: Click handlers for navigation

### Push Services

- **Firebase (Chrome/Edge)**: FCM endpoints
- **Mozilla (Firefox)**: Mozilla push service
- **Apple (Safari)**: APNs for web push
- **VAPID Authentication**: Consistent across all services

## Future Enhancements

### Planned Improvements

- **Delivery Analytics**: Track open rates and user engagement
- **Smart Retry Logic**: Exponential backoff for failed deliveries
- **Subscription Management**: Automatic cleanup of stale subscriptions
- **Performance Metrics**: Detailed timing and throughput monitoring
- **A/B Testing**: Notification content and timing optimization

### Architecture Evolution

- **Message Queue Migration**: Redis/BullMQ for high-volume scenarios
- **Microservice Decomposition**: Separate services per notification type  
- **Event-Driven Architecture**: React to database changes instead of polling
- **Multi-Region Deployment**: Geo-distributed notification delivery