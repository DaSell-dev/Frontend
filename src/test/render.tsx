import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react-native'
import type { ReactElement } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }

export async function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } })
  const utils = await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </SafeAreaProvider>,
  )
  return { ...utils, client }
}

// React Native의 URL은 searchParams가 없어서 직접 나눈다
export type Called = { pathname: string; query: Record<string, string> }

function parse(input: unknown): Called {
  const [base, qs = ''] = String(input).split('?')
  const query = Object.fromEntries(qs.split('&').filter(Boolean).map((kv) => kv.split('=').map(decodeURIComponent)))
  return { pathname: base.replace(/^https?:\/\/[^/]+/, ''), query }
}

/** fetch를 URL 경로별 응답으로 바꾼다. 호출된 URL은 calls에 남는다 */
export function mockApi(handler: (url: Called) => { status?: number; body: unknown }) {
  const calls: Called[] = []
  jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = parse(input)
    calls.push(url)
    const { status = 200, body } = handler(url)
    return { ok: status < 400, status, json: async () => body } as Response
  })
  return calls
}

export const ok = (data: unknown) => ({ body: { data, error: null } })
export const fail = (status: number, code: string, message: string) => ({ status, body: { data: null, error: { code, message } } })
