# Stage 1: build the React panel (no .env is copied into this stage)
FROM node:20-alpine AS panel-build
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Node.js 20 LTS üzerinde çalıştır
FROM node:20-alpine

ENV NODE_ENV=production

# Çalışma dizini
WORKDIR /app

# Önce sadece package dosyalarını kopyala (cache'i verimli kullanmak için)
COPY backend/package.json backend/package-lock.json ./

# Sadece production bağımlılıkları; install script'leri çalıştırılmaz
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

# Uygulama dosyalarını kopyala
COPY backend/src/ ./src/
COPY backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

# Derlenmiş React paneli (src dışında: compose ./backend/src'yi bind-mount eder)
COPY --from=panel-build /frontend/dist /app/panel

# Log ve yerel yükleme klasörleri root olmayan kullanıcıya ait olsun
RUN mkdir -p /app/logs /app/src/public/uploads \
  && chmod +x /usr/local/bin/docker-entrypoint.sh \
  && chown -R node:node /app/logs /app/src/public/uploads
USER node

# 3000 portunu aç
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -q --spider http://127.0.0.1:3000/api/health || exit 1

# Migration'ları uygula, sonra uygulamayı başlat
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "src/index.js"]
