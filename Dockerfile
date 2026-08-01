# ---------- Build stage ----------
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

COPY . .

RUN npm run build

# ---------- Serve stage ----------
FROM nginxinc/nginx-unprivileged:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d

# wildcard avoids hardcoding the project name from angular.json;
# swap for the exact name if you have multiple projects in dist/
COPY --from=build --chown=nginx:nginx /app/dist/*/browser /usr/share/nginx/html

USER nginx

EXPOSE 4200

ENTRYPOINT ["nginx", "-c", "/etc/nginx/nginx.conf"]
CMD ["-g", "daemon off;"]