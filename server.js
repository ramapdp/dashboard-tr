require('dotenv').config();
const app = require('./src/app');
const db = require('./src/config/database');

const PORT = process.env.PORT || 5000;

db.query('SELECT NOW()')
    .then((res) => {
        console.log(`✅ Database terkoneksi pada: ${res.rows[0].now}`);
        
        app.listen(PORT, () => {
            console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ Gagal terhubung ke database:', err.message);
        process.exit(1);
    });