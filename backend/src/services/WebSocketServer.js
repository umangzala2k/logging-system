const WebSocket = require('ws');

/**
 * A WebSocket server class that handles real-time communication with clients.
 * It broadcasts data to all connected clients.
 */
class WebSocketServer {
    /**
     * Creates an instance of WebSocketServer.
     * @param {http.Server} server - The HTTP server to attach the WebSocket server to.
     */
    constructor(server) {
        this.wss = new WebSocket.Server({ server, path: '/api/ws' });
        this.wss.on('connection', (ws) => {
            console.log('Client connected to WebSocket');
            ws.on('close', () => {
                console.log('Client disconnected');
            });
        });
    }

    /**
     * Broadcasts data to all connected WebSocket clients.
     * @param {object} data - The data to send to the clients.
     */
    broadcast(data) {
        this.wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(data));
            }
        });
    }
}

module.exports = WebSocketServer;
