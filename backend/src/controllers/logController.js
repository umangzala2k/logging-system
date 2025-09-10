const Log = require('../models/Log');

/**
 * Retrieves a paginated and filtered list of logs from the database.
 * Supports filtering by log level, service, and a full-text search on the message.
 *
 * @param {object} req - The Express request object.
 * @param {object} res - The Express response object.
 * @param {function} next - The Express next middleware function.
 */
exports.getLogs = async (req, res, next) => {
    try {
        const { level, service, q, limit = 20, skip = 0 } = req.query;
        const query = {};

        if (level) query.level = level;
        if (service) query.service = service;

        if (q) {
            query.$or = [
                { message: { $regex: q, $options: 'i' } },
                { userId: { $regex: q, $options: 'i' } }
            ];
        }

        const logs = await Log.find(query)
            .sort({ timestamp: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip));

        const total = await Log.countDocuments(query);

        res.json({
            logs,
            total,
            page: Math.floor(skip / limit) + 1,
            pages: Math.ceil(total / limit),
        });
    } catch (err) {
        next(err);
    }
};

/**
 * Retrieves statistics about the logs, such as total logs, error rate, and counts per log level.
 * It can filter the statistics by a given time range (e.g., '1h', '24h', '7d').
 *
 * @param {object} req - The Express request object.
 * @param {object} res - The Express response object.
 * @param {function} next - The Express next middleware function.
 */
exports.getLogStats = async (req, res, next) => {
    try {
        const { time_range = '24h' } = req.query;
        const query = {};

        if (time_range) {
            const now = new Date();
            let startDate;

            switch (time_range) {
                case '1h':
                    startDate = new Date(now.getTime() - 60 * 60 * 1000);
                    break;
                case '24h':
                    startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                    break;
                case '7d':
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    break;
                default:
                    // No specific time range or 'all'
                    break;
            }

            if (startDate) {
                query.timestamp = { $gte: startDate };
            }
        }

        const total_logs = await Log.countDocuments(query);

        const level_counts = await Log.aggregate([
            { $match: query },
            { $group: { _id: '$level', count: { $sum: 1 } } },
        ]);

        const error_logs = level_counts.find(l => l._id === 'ERROR')?.count || 0;
        const error_rate = total_logs > 0 ? (error_logs / total_logs) * 100 : 0;

        const stats = {
            total_logs,
            error_rate: error_rate.toFixed(2),
            level_counts: level_counts.reduce((acc, item) => {
                acc[item._id] = item.count;
                return acc;
            }, { INFO: 0, WARN: 0, ERROR: 0 }),
        };

        res.json(stats);
    } catch (err) {
        next(err);
    }
};
