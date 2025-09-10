const mongoose = require('mongoose');

/**
 * Mongoose schema for the Log model.
 * Defines the structure of a log entry in the database.
 */
const LogSchema = new mongoose.Schema({
    /**
     * A unique identifier for the log entry.
     */
    id: {
        type: String,
        required: true,
        unique: true,
    },
    /**
     * The timestamp of when the log was created.
     */
    timestamp: {
        type: Date,
        required: true,
        default: Date.now,
    },
    /**
     * The severity level of the log (e.g., INFO, WARN, ERROR).
     */
    level: {
        type: String,
        required: true,
        enum: ['INFO', 'WARN', 'ERROR'],
    },
    /**
     * The service or component that generated the log.
     */
    service: {
        type: String,
        required: true,
        enum: ['auth', 'payments', 'notifications'],
    },
    /**
     * The log message.
     */
    message: {
        type: String,
        required: true,
    },
    /**
     * The user ID associated with the log.
     */
    userId: {
        type: String,
        required: true,
    },
});

/**
 * Create an index on the timestamp field to improve query performance for time-based searches.
 */
LogSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Log', LogSchema);
