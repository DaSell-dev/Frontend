# DaSell Frontend

[![ci](https://github.com/DaSell-dev/Frontend/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/DaSell-dev/Frontend/actions/workflows/ci.yml)

DaSell(다셀) 웹 화면. 동네 직거래, 안전결제, 실시간 경매.

- 백엔드: https://github.com/DaSell-dev/Backend
- 스택: React, TypeScript, Vite, React Router, TanStack Query, Vitest

백엔드(기본 http://localhost:8080)를 띄우고, 로그인 화면이 생기기 전까지는 `.env.example`을 `.env.local`로 복사해 `DEV_ACCESS_TOKEN`을 넣는다. 개발 서버가 `/api` 요청에 붙여 보낸다.

```
npm install
npm run dev     # http://localhost:5173
npm test
npm run build
```
