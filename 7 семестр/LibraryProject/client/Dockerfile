# Этап 1: Сборка React Bundle
FROM node:22-alpine AS build
WORKDIR /app
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
# Указываем, что запросы пойдут на текущий хост (Nginx всё перенаправит)
ENV VITE_API_URL=/api/
RUN npm run build

# Этап 2: Раздача через Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Конфиг из репозитория (build context — корень проекта)
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]
