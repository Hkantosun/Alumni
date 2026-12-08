# Stage 1: build the React panel (no .env is copied into this stage)
FROM node:20-alpine AS panel-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Node.js 20 LTS üzerinde çalıştır
FROM node:20-alpine

# Çalışma dizini
WORKDIR /app

# Önce sadece package.json kopyala (cache'i verimli kullanmak için)
COPY backend/package.json ./

# Bağımlılıkları yükle
RUN npm install --production

# Uygulama dosyalarını kopyala
COPY backend/src/ ./src/

# Derlenmiş React paneli (src dışında: compose ./backend/src'yi bind-mount eder)
COPY --from=panel-build /frontend/dist /app/panel

# 3000 portunu aç
EXPOSE 3000

# Uygulamayı başlat
CMD ["node", "src/index.js"]
