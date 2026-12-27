/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// 개발 서버는 /api를 백엔드로 넘긴다. 로그인 화면이 생기기 전까지는 .env.local의
// DEV_ACCESS_TOKEN을 프록시에서 붙인다. VITE_ 접두사가 없어서 번들에는 들어가지 않는다.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const token = env.DEV_ACCESS_TOKEN

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.API_PROXY_TARGET || 'http://localhost:8080',
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq, req) => {
              if (token && !req.headers.authorization) {
                proxyReq.setHeader('Authorization', `Bearer ${token}`)
              }
            })
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
    },
  }
})
