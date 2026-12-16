# syntax=docker.io/docker/dockerfile:1

FROM node:20-alpine AS base

# Install libc6-compat for SWC / Turbopack native binary support on Alpine
RUN apk add --no-cache libc6-compat

# ==============================================================
# Etapa 1. Rebuild the source code only when needed
# ==============================================================
FROM base AS builder

WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
# Omit --production flag for TypeScript devDependencies
RUN npm ci

# Copia as pastas do projeto atual (adaptado para o seu diretório real)
COPY app ./app
COPY components ./components
COPY hooks ./hooks
COPY lib ./lib
COPY public ./public
COPY services ./services
COPY types ./types
COPY proxy.ts .
COPY next.config.ts .
COPY tsconfig.json .
COPY components.json .
COPY postcss.config.mjs .
COPY eslint.config.mjs .

# Environment variables must be present at build time
# https://github.com/vercel/next.js/discussions/14030
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# Next.js collects completely anonymous telemetry data about general usage. Learn more here: https://nextjs.org/telemetry
# ENV NEXT_TELEMETRY_DISABLED 1

# Build Next.js
RUN npm run build

# Note: It is not necessary to add an intermediate step that does a full copy of `node_modules` here

# ==============================================================
# Etapa 2. Production image, copy all the files and run next
# ==============================================================
FROM base AS runner

WORKDIR /app

# Don't run production as root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

USER nextjs

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Environment variables must be redefined at run time
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# ENV NEXT_TELEMETRY_DISABLED 1

# Note: Don't expose ports here, Compose will handle that for us

CMD ["node", "server.js"]

# ==============================================================
# Etapa Extra. Ambiente de Desenvolvimento (para o Compose DEV)
# ==============================================================
FROM base AS dev
WORKDIR /app
# Apenas instala dependencias e roda no modo hot-reload
COPY package.json package-lock.json* ./
RUN npm ci
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]
