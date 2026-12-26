FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl poppler-utils calibre && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["npm", "start"]
