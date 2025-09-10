const { v4: uuidv4 } = require('uuid');

/**
 * Custom error handling middleware for Express.
 * It logs the error with a unique ID and the request ID, then sends a generic
 * 500 Internal Server Error response to the client.
 *
 * @param {Error} err - The error object.
 * @param {object} req - The Express request object.
 * @param {object} res - The Express response object.
 * @param {function} next - The Express next middleware function.
 */
const errorHandler = (err, req, res, next) => {
    const errorId = uuidv4();
    console.error(`Error ID: ${errorId}`);
    console.error(`Request ID: ${req.requestId}`);
    console.error(err.stack);

    res.status(500).json({
        error: 'An internal server error occurred',
        errorId,
        requestId: req.requestId,
    });
};

module.exports = errorHandler;
