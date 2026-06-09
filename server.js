const http = require('http');
const WebSocket = require('ws');
require('dotenv').config();
const app = require('./src/app');
const db = require('./src/config/database');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Initialize WebSocket Server
const wss = new WebSocket.Server({ server, path: '/ws/dynamic-value' });

const subscriptions = new Map();

wss.on('connection', (ws, req) => {
    console.log(`[WS] New connection from ${req.socket.remoteAddress}`);
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message.toString());
            console.log(`[WS] Received message:`, data);
            if (data.action === 'subscribe' && data.tag) {
                // Register the connection for the requested tag
                if (!subscriptions.has(data.tag)) {
                    subscriptions.set(data.tag, new Set());
                }
                subscriptions.get(data.tag).add(ws);
                console.log(`[WS] Client subscribed to tag: ${data.tag}`);
                
                // Immediately send one payload so it doesn't wait 2 seconds
                ws.send(JSON.stringify({ value: 'CONNECTED', diff: 0, trend: 'neutral' }));
            }
        } catch (e) {
            console.error('[WS] Invalid WS message:', e);
        }
    });

    ws.on('close', () => {
        console.log(`[WS] Connection closed`);
        subscriptions.forEach((clients) => clients.delete(ws));
    });
});

// Simulation loop: Emits simulated data every 2 seconds
setInterval(() => {
    subscriptions.forEach((clients, tag) => {
        if (clients.size === 0) return;

        let payload = { value: 0, diff: 0, trend: 'neutral' };

        // Simple mock logic based on tag name
        if (tag.includes('status')) {
            // Keep it simple: 3 states makes testing == and != easy
            const statuses = ['ON', 'OFF', 'TRIPPED'];
            payload.value = statuses[Math.floor(Math.random() * statuses.length)];
            payload.diff = 0;
        } else {
            // Numeric tags: Provide clean, bounded ranges so thresholds are easy to set
            let newValue = 0;
            if (tag.includes('voltage')) {
                // Voltage fluctuates between 200 and 240
                newValue = Math.floor(Math.random() * (240 - 200 + 1)) + 200;
            } else if (tag.includes('load')) {
                // Load fluctuates between 0 and 100 (percentage)
                newValue = Math.floor(Math.random() * 101);
            } else if (tag.includes('frequency')) {
                // Frequency fluctuates between 49.0 and 51.0
                newValue = Number((Math.random() * (51.0 - 49.0) + 49.0).toFixed(1));
            } else {
                // Default fallback (like current) between 0 and 500
                newValue = Math.floor(Math.random() * 501);
            }

            const diff = (Math.random() * 5).toFixed(1);
            const trend = Math.random() > 0.5 ? 'up' : 'down';
            
            payload = { value: newValue, diff: Number(diff), trend };
        }

        const msg = JSON.stringify(payload);
        clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(msg);
            }
        });
    });
}, 2000);

db.query('SELECT NOW()')
    .then((res) => {
        console.log(`✅ Database terkoneksi pada: ${res.rows[0].now}`);
        
        server.listen(PORT, () => {
            console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Gagal terhubung ke database:', err.message);
        process.exit(1);
    });