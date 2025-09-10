require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const Log = require('../models/Log');
const connectDB = require('../config/db');

/**
 * A collection of log templates for seeding historical data.
 */
const LOG_TEMPLATES = [
    { level: 'INFO', service: 'payments', message: 'Payment of $50 processed successfully.', userId: 'user_101' },
    { level: 'INFO', service: 'notifications', message: 'Email notification sent to user@example.com.', userId: 'user_202' },
    { level: 'WARN', service: 'payments', message: 'Payment gateway responding with high latency.', userId: 'user_303' },
    { level: 'WARN', service: 'notifications', message: 'SMS notification delivery delayed due to carrier issues.', userId: 'user_101' },
    { level: 'ERROR', service: 'payments', message: 'Critical error processing transaction. Payment gateway unreachable.', userId: 'user_404' },
    { level: 'ERROR', service: 'notifications', message: 'Failed to connect to notification service. Connection timed out.', userId: 'user_505' },
];

/**
 * Generates a random date within a given range.
 *
 * @param {Date} start - The start date of the range.
 * @param {Date} end - The end date of the range.
 * @returns {Date} A random date between the start and end dates.
 */
const generateRandomDate = (start, end) => {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

/**
 * Seeds the database with historical log data.
 * It first connects to the database, clears any existing logs,
 * then generates and inserts 500 new log entries with random timestamps over the last 30 days.
 *
 * @async
 * @function seedData
 */
const seedData = async () => {
    console.log('Connecting to database...');
    await connectDB();
    console.log('Database connected. Clearing old logs...');
    await Log.deleteMany({});
    console.log('Old logs cleared. Seeding new historical data...');

    const logs = [];
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 30); // 30 days ago

    for (let i = 0; i < 500; i++) {
        const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
        const log = new Log({
            id: uuidv4(),
            timestamp: generateRandomDate(startDate, endDate),
            level: template.level,
            service: template.service,
            message: `${template.message} (Historical Entry #${i + 1})`,
            userId: template.userId,
        });
        logs.push(log);
    }

    await Log.insertMany(logs);
    console.log('Successfully seeded 500 historical log entries.');

    await mongoose.disconnect();
    console.log('Database connection closed.');
};

/**
 * Executes the seedData function and handles any potential errors.
 */
seedData().catch(err => {
    console.error('Failed to seed data:', err);
    mongoose.disconnect();
});
