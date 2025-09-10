require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const logRoutes = require('./routes/logRoutes');
const errorHandler = require('./utils/errorHandler');
const { v4: uuidv4 } = require('uuid');
const WebSocketServer = require('./services/WebSocketServer');
const LogGenerator = require('./services/LogGenerator');

// Initialize Express app and HTTP server.
const app = express();
const server = http.createServer(app);

// Connect to the MongoDB database.
connectDB();

// Apply middleware.
app.use(cors());
app.use(express.json());

/**
 * Middleware to add a unique request ID to each incoming request.
 * This is useful for tracking and logging purposes.
 */
app.use((req, res, next) => {
    req.requestId = uuidv4();
    next();
});

// Define API routes.
app.use('/api/logs', logRoutes);

// Apply custom error handling middleware.
app.use(errorHandler);

// Define the port for the server.
const PORT = process.env.PORT || 5001;

// Start the server.
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    // Initialize the WebSocket server and attach it to the HTTP server.
    const wss = new WebSocketServer(server);
    
    // Start the log generator service.
    const logGenerator = new LogGenerator();
    logGenerator.start();

    /**
     * Set up a listener for new logs from the LogGenerator.
     * When a new log is generated, it is broadcast to all connected WebSocket clients.
     */
    logGenerator.on('newLog', (log) => {
        wss.broadcast(log);
    });
});
