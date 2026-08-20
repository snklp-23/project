# ============================================================
# Frontend Dockerfile — Multi-stage: Build + Nginx
# ============================================================

# ---------- Stage 1: Build the React app ----------
FROM node:22-alpine AS build

WORKDIR /app

# Install dependencies first (layer caching)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source code and build
COPY . .
RUN npm run build

# ---------- Stage 2: Serve with Nginx ----------
FROM nginx:stable-alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy nginx config template and entrypoint script
COPY nginx.conf /etc/nginx/templates/nginx.conf.template
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Copy built files from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# BACKEND_URL is injected at runtime:
#   docker run -e BACKEND_URL=http://internal-alb-xxx:5000 frontend
ENV BACKEND_URL=http://localhost:5000

ENTRYPOINT ["/docker-entrypoint.sh"]
