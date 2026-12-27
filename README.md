# DaSell Frontend

[![ci](https://github.com/DaSell-dev/Frontend/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/DaSell-dev/Frontend/actions/workflows/ci.yml)

DaSell(다셀) 앱과 웹. 동네 직거래, 안전결제, 실시간 경매.
React Native + Expo 한 코드로 Android, iOS, 웹을 만든다.

- 백엔드: https://github.com/DaSell-dev/Backend
- 스택: Expo SDK 58, Expo Router, TypeScript, TanStack Query, Jest + Testing Library

```
npm install
cp .env.example .env.local   # 백엔드 주소, 개발용 토큰
npm run web                  # 웹 (http://localhost:8081)
npm run android              # Android 에뮬레이터·기기
npm test
npm run build:web            # dist/
```

화면 기준은 디자인 v4. 폰 너비는 모바일 화면, 1024px 이상은 PC 화면(P1·P2)으로 바뀐다.
