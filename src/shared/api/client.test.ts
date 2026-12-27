import { describe, expect, it } from 'vitest'
import { fail, mockApi, ok } from '../../test/render'
import { ACCESS_TOKEN_KEY, ApiError, apiGet } from './client'

describe('apiGet', () => {
  it('data를 꺼내고 빈 값은 쿼리에서 뺀다', async () => {
    const calls = mockApi(() => ok({ items: [], nextCursor: null }))
    const data = await apiGet('/listings', { radiusKm: 3, categoryId: null, cursor: undefined })
    expect(data).toEqual({ items: [], nextCursor: null })
    expect(calls[0].pathname).toBe('/api/v1/listings')
    expect(calls[0].search).toBe('?radiusKm=3')
  })

  it('저장된 토큰을 Authorization 헤더로 보낸다', async () => {
    localStorage.setItem(ACCESS_TOKEN_KEY, 'abc')
    mockApi(() => ok({}))
    await apiGet('/listings')
    const init = (fetch as unknown as { mock: { calls: [unknown, RequestInit][] } }).mock.calls[0][1]
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer abc')
  })

  it('error.code가 있으면 status와 code를 담아 던진다', async () => {
    mockApi(() => fail(400, 'U4001', '동네를 먼저 설정해 주세요.'))
    const error = await apiGet('/listings').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, code: 'U4001', message: '동네를 먼저 설정해 주세요.' })
  })
})
