# syntax=docker/dockerfile:1

# ---- build stage ----
FROM node:20-alpine AS build
WORKDIR /app
# Install deps against the lockfile for reproducible builds
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
# Build the static site
COPY . .
RUN yarn build

# ---- serve stage ----
FROM nginx:1.27-alpine AS serve
# SPA-friendly nginx config (harmless for this app — it uses hash routing)
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Ship only the built assets
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
# Use 127.0.0.1 (not "localhost"): busybox wget resolves localhost to ::1 first,
# but nginx here listens on IPv4 only, so localhost would false-fail the check.
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1
CMD ["nginx", "-g", "daemon off;"]
