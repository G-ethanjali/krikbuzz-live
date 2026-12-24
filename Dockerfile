FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && apt-get clean
WORKDIR /app
COPY . .
RUN npm ci && npx prisma generate && npm run check && npm run build
ENV HOST=0.0.0.0 NODE_ENV=production
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s CMD node -e "fetch('http://localhost:3000/api/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["sh","-c","npm run db && exec node --import tsx apps/api/index.ts"]