import { ApiError, apiGet, apiSend, buildUrl } from './client'

jest.mock('./token', () => ({ getAccessToken: jest.fn(async () => 'tok') }))

const mockFetch = (status: number, body: unknown) =>
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: status < 400, status, json: async () => body } as Response)

afterEach(() => jest.restoreAllMocks())

describe('buildUrl', () => {
  it('값이 없는 파라미터는 뺀다', () => {
    expect(buildUrl('/listings', { radiusKm: 3, categoryId: null, cursor: undefined })).toBe(
      'http://localhost:8080/api/v1/listings?radiusKm=3',
    )
  })
})

describe('apiGet', () => {
  it('data를 돌려주고 토큰을 붙인다', async () => {
    const spy = mockFetch(200, { data: { id: 1 }, error: null })
    await expect(apiGet('/listings/1')).resolves.toEqual({ id: 1 })
    expect((spy.mock.calls[0][1] as RequestInit).headers).toMatchObject({ Authorization: 'Bearer tok' })
  })

  it('오류 응답은 코드와 메시지를 담은 ApiError', async () => {
    mockFetch(400, { data: null, error: { code: 'U4001', message: '동네를 먼저 설정해 주세요' } })
    await expect(apiGet('/listings')).rejects.toMatchObject({ status: 400, code: 'U4001' })
  })

  it('연결 실패는 status 0', async () => {
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('network'))
    const err = (await apiGet('/listings').catch((e: unknown) => e)) as ApiError
    expect(err).toBeInstanceOf(ApiError)
    expect(err.status).toBe(0)
  })
})

describe('apiSend', () => {
  it('메서드, JSON 본문, 토큰을 붙여 보내고 data를 돌려준다', async () => {
    const spy = mockFetch(200, { data: { regionName: '망원동' }, error: null })
    await expect(apiSend('PUT', '/users/me/region', { regionName: '망원동', lat: 37.55, lng: 126.9 })).resolves.toEqual({ regionName: '망원동' })
    const [url, init] = spy.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('http://localhost:8080/api/v1/users/me/region')
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toEqual({ regionName: '망원동', lat: 37.55, lng: 126.9 })
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json', Authorization: 'Bearer tok' })
  })

  it('검증 오류도 ApiError', async () => {
    mockFetch(400, { data: null, error: { code: 'C4001', message: 'regionName: 공백일 수 없습니다' } })
    await expect(apiSend('PUT', '/users/me/region', {})).rejects.toMatchObject({ status: 400, code: 'C4001' })
  })
})
