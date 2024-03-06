FROM node:18-slim AS base

RUN npm config set registry https://registry.npmmirror.com/


ENV PNPM_REGISTRY=https://registry.npmmirror.com/
RUN npm i -g pnpm


FROM base As dependencies

WORKDIR /home/nexClip/save-video-server
COPY package.json pnpm-lock.yaml ./
RUN pnpm install

FROM base AS build

WORKDIR /home/nexClip/save-video-server
COPY . .
COPY --from=dependencies /home/nexClip/save-video-server/node_modules ./node_modules

EXPOSE 8888

CMD ["pnpm", "start"]
