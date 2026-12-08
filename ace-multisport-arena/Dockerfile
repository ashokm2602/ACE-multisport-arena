# Build the Angular client-side application.
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Serve the static SPA and proxy API requests to the backend.
FROM nginx:alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ace-multisport-arena/browser/ /usr/share/nginx/html/

EXPOSE 80
