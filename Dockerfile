FROM node:26-alpine AS base

WORKDIR /home/node/app

# Dependencies and build stage
FROM base AS builder

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/releases/ .yarn/releases/

RUN node .yarn/releases/yarn-*.cjs install --immutable

COPY tsconfig.json vite.config.ts ./
COPY static/ static/
COPY src/ src/

RUN node .yarn/releases/yarn-*.cjs build

# Runner stage
FROM base AS runner

RUN apk add --no-cache dumb-init

ENV NODE_ENV="production"
ENV NODE_OPTIONS="--enable-source-maps"
ENV HOST="0.0.0.0"
ENV PORT=8281
ENV ORIGIN="https://skyra.pw"

COPY --chown=node:node package.json ./
COPY --from=builder --chown=node:node /home/node/app/build ./build

USER node

EXPOSE 8281

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "build"]
