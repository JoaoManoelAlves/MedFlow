FROM oven/bun:1.4.5 AS bun
FROM node:26-bookworm

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun

WORKDIR /app

RUN chown node:node /app
USER node

COPY --chown=node:node package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY --chown=node:node . .
RUN bun run prisma generate --config prisma7.config.ts

EXPOSE 3000

CMD ["bun", "run", "dev", "--hostname", "0.0.0.0"]
