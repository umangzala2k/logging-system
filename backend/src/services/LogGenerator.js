const cron = require('node-cron');
const { v4: uuidv4 } = require('uuid');
const EventEmitter = require('events');
const Log = require('../models/Log');
require('dotenv').config();

/**
 * A collection of predefined log message templates.
 * Used by the LogGenerator to create realistic log entries.
 */
const LOG_TEMPLATES = [
    { level: 'INFO', service: 'payments', message: 'Payment of $50 processed successfully.' },
    { level: 'INFO', service: 'notifications', message: 'Email notification sent to user@example.com.' },
    { level: 'WARN', service: 'payments', message: 'Payment gateway responding with high latency.' },
    { level: 'WARN', service: 'notifications', message: 'SMS notification delivery delayed due to carrier issues.' },
    { level: 'ERROR', service: 'payments', message: 'Critical error processing transaction. Payment gateway unreachable.' },
    { level: 'ERROR', service: 'notifications', message: 'Failed to connect to notification service. Connection timed out.' },
    { level: 'INFO', service: 'payments', message: 'Refund of $25 issued to user_123.' },
    { level: 'INFO', service: 'notifications', message: 'Push notification sent to device "ios_789".' },
    { level: 'WARN', service: 'payments', message: 'Subscription renewal for user_456 failed. Retrying in 1 hour.' },
    { level: 'WARN', service: 'notifications', message: 'Batch of 100 emails failed to send due to a network error.' },
    { level: 'ERROR', service: 'payments', message: 'Invalid credit card number provided for transaction #987.' },
    { level: 'ERROR', service: 'notifications', message: 'Failed to find template for notification ID: 555.' },
    { level: 'INFO', service: 'payments', message: 'Stripe webhook received for a new subscription.' },
    { level: 'INFO', service: 'notifications', message: 'In-app message "Welcome to our new feature!" displayed to user.' },
    { level: 'WARN', service: 'payments', message: 'Transaction for order #1122 flagged as potentially fraudulent.' },
    { level: 'WARN', service: 'notifications', message: 'Rate limit for SMS messages exceeded for the day.' },
    { level: 'ERROR', service: 'payments', message: 'Failed to fetch currency conversion rates.' },
    { level: 'ERROR', service: 'notifications', message: 'Service worker for push notifications is not registered.' },
    { level: 'INFO', service: 'payments', message: 'User_555\'s payment method updated successfully.' },
    { level: 'INFO', service: 'notifications', message: 'Digest email sent to 1000 users.' },
    { level: 'WARN', service: 'payments', message: 'API key for PayPal integration is nearing its expiration date.' },
    { level: 'WARN', service: 'notifications', message: 'Some notification preferences for user_666 are missing.' },
    { level: 'ERROR', service: 'payments', message: 'Payment method for user_777 is blocked.' },
    { level: 'ERROR', service: 'notifications', message: 'Notification queue overflowed. Dropping new messages.' },
    { level: 'INFO', service: 'payments', message: 'Subscription for plan "Pro" activated for user_888.' },
    { level: 'INFO', service: 'notifications', message: 'SMS message "Your verification code is 12345" sent successfully.' },
    { level: 'WARN', service: 'payments', message: 'Payment gateway API responded with a non-standard error code.' },
    { level: 'WARN', service: 'notifications', message: 'An attempt to send a notification to an unknown user was logged.' },
    { level: 'ERROR', service: 'payments', message: 'User_999 attempted to pay with an expired card.' },
    { level: 'ERROR', service: 'notifications', message: 'Certificate for push notification service is invalid.' },
    { level: 'INFO', service: 'payments', message: 'Subscription cancelled for user_101.' },
    { level: 'INFO', service: 'notifications', message: 'New message received in webhook from Slack.' },
    { level: 'WARN', service: 'payments', message: 'Multiple chargeback requests detected for different users.' },
    { level: 'WARN', service: 'notifications', message: 'Email server is responding slowly. Queue is growing.' },
    { level: 'ERROR', service: 'payments', message: 'Failed to record transaction ID in database.' },
    { level: 'ERROR', service: 'notifications', message: 'Failed to authenticate with third-party notification provider.' },
    { level: 'INFO', service: 'payments', message: 'Invoice for user_202 generated and marked as paid.' },
    { level: 'INFO', service: 'notifications', message: 'User_303 opened the notification email "Your order has shipped".' },
    { level: 'WARN', service: 'payments', message: 'Suspiciously large transaction for user_404.' },
    { level: 'WARN', service: 'notifications', message: 'Scheduled daily reports are failing to send.' },
    { level: 'ERROR', service: 'payments', message: 'Payment processor is returning connection refused errors.' },
    { level: 'ERROR', service: 'notifications', message: 'The `notifications` service is currently experiencing a critical outage.' },
];

/**
 * A class that generates logs at a scheduled interval and emits an event for each new log.
 * It uses node-cron for scheduling and extends EventEmitter to notify listeners of new logs.
 */
class LogGenerator extends EventEmitter {
    /**
     * Creates an instance of LogGenerator.
     */
    constructor() {
        super();
        this.job = null;
    }

    /**
     * Starts the log generation process.
     * A cron job is scheduled based on the LOG_GEN_INTERVAL environment variable or a default value.
     * On each tick of the cron job, a new log is created from a random template, saved to the database,
     * and a 'newLog' event is emitted.
     */
    start() {
        const interval = process.env.LOG_GEN_INTERVAL || '*/5 * * * * *';
        this.job = cron.schedule(interval, async () => {
            try {
                const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
                const newLog = new Log({
                    id: uuidv4(),
                    timestamp: new Date(),
                    level: template.level,
                    service: template.service,
                    message: template.message,
                    userId: `user_${Math.floor(Math.random() * 1000)}`,
                });
                await newLog.save();
                console.log('Generated new log:', newLog.id);
                this.emit('newLog', newLog);
            } catch (error) {
                console.error('Error generating log:', error);
            }
        });
    }

    /**
     * Stops the log generation cron job.
     */
    stop() {
        if (this.job) {
            this.job.stop();
        }
    }
}

module.exports = LogGenerator;
