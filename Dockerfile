# 모두의 테이블오더 PoC - 백엔드 (단일 앱; 프론트 빌드 산출물 서빙은 후속 단위에서 연결)
FROM node:18-alpine
WORKDIR /app

COPY package.json yarn.lock* ./
COPY packages/shared/package.json packages/shared/
COPY packages/backend/package.json packages/backend/
RUN yarn install --frozen-lockfile || yarn install

COPY . .
RUN yarn workspace @cto/shared build && yarn workspace @cto/backend build

EXPOSE 3000
CMD ["node", "packages/backend/dist/main.js"]
