const express = require('express');
const cors = require('cors');
const grafanaRoutes    = require("./routes/grafanaRoutes")
const datapointRoutes  = require("./routes/datapointRoutes")

const app = express();

const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(o => o.trim())
    : true; // Allow all origins if FRONTEND_URL is not set

const corsOptions = {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/grafana",     grafanaRoutes)
app.use("/api/datapoints",  datapointRoutes)

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Selamat datang di API Dashboard TR!',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Aplikasi berjalan dengan baik!' });
});

// Nanti Anda bisa import routes di sini:
// const userRoutes = require('./routes/userRoutes');
// app.use('/api/users', userRoutes);

module.exports = app;