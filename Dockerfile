# Gunakan image Node.js versi ringan (Alpine Linux)
FROM node:18-alpine

# Tentukan direktori kerja di dalam container
WORKDIR /usr/src/app

# Salin package.json dan package-lock.json terlebih dahulu
# Ini memanfaatkan caching Docker agar npm install tidak dijalankan ulang jika tidak ada package baru
COPY package*.json ./

# Install dependencies
RUN npm install

# Salin sisa kode sumber aplikasi ke dalam container
COPY . .

# Ekspos port yang digunakan aplikasi (sesuai dengan ENV PORT=8080 di docker-compose)
EXPOSE 8080

# Jalankan aplikasi menggunakan script "dev" untuk live-reload (nodemon)
CMD ["npm", "run", "dev"]