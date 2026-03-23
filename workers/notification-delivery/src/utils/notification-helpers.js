import { workerConfig } from '../config.js';

export function getRetryDelayMinutes(attempts) {
  const { retryDelayMinutes } = workerConfig.worker;
  return retryDelayMinutes[attempts] || retryDelayMinutes.default;
}

export function categorizeNotificationFailure(error, subscriptionsCount) {
  if (subscriptionsCount === 0) {
    return 'NO_ACTIVE_SUBSCRIPTIONS';
  }

  if (error && error.statusCode) {
    if (error.statusCode === 410) {
      return 'SUBSCRIPTION_EXPIRED';
    }
    if (error.statusCode === 404) {
      return 'SUBSCRIPTION_NOT_FOUND';
    }
    if (error.statusCode === 413) {
      return 'PAYLOAD_TOO_LARGE';
    }
    if (error.statusCode >= 500) {
      return 'PUSH_SERVICE_ERROR';
    }
    if (error.statusCode >= 400) {
      return 'CLIENT_ERROR';
    }
  }

  if (error && error.code) {
    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      return 'NETWORK_ERROR';
    }
    if (error.code === 'ETIMEDOUT') {
      return 'TIMEOUT_ERROR';
    }
  }

  return 'UNKNOWN_ERROR';
}

export function generateErrorMessage(error, category, subscriptionsCount) {
  const baseMessage = `${category}: `;

  if (category === 'NO_ACTIVE_SUBSCRIPTIONS') {
    return `${baseMessage}User has no active push subscriptions`;
  }

  if (error && error.message) {
    return `${baseMessage}${error.message}`;
  }

  return `${baseMessage}Unknown error occurred`;
}

export function isTemporaryFailure(errorCategory) {
  const temporaryErrors = [
    'NETWORK_ERROR',
    'TIMEOUT_ERROR',
    'PUSH_SERVICE_ERROR',
    'UNKNOWN_ERROR'
  ];

  return temporaryErrors.includes(errorCategory);
}

export function shouldCleanupSubscription(errorCategory) {
  const cleanupErrors = [
    'SUBSCRIPTION_EXPIRED',
    'SUBSCRIPTION_NOT_FOUND'
  ];

  return cleanupErrors.includes(errorCategory);
}