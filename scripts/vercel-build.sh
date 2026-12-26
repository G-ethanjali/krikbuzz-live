#!/usr/bin/env bash
set -eu
npx prisma generate
npm run build
npx esbuild apps/api/index.ts --bundle --platform=node --packages=external --format=esm --outfile=apps/api/dist/server.mjs
if [ "$VERCEL_ENV" = production ]; then
  DATABASE_URL="${DATABASE_URL_UNPOOLED:?}" npm run db
fi
