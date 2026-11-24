FROM node:22-slim

WORKDIR /app

COPY tools/pnpm-9.12.0.tgz /tmp/pnpm-9.12.0.tgz
RUN mkdir -p /opt/pnpm \
    && tar -xzf /tmp/pnpm-9.12.0.tgz -C /opt/pnpm --strip-components=2 \
    && ln -s /opt/pnpm/bin/pnpm.cjs /usr/local/bin/pnpm \
    && ln -s /opt/pnpm/bin/pnpx.cjs /usr/local/bin/pnpx \
    && pnpm --version \
    && rm /tmp/pnpm-9.12.0.tgz

COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/index.js"]
