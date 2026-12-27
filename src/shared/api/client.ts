/** 백엔드 공통 응답: { data, error: { code, message } } */
interface GlobalResponse<T> {
  data: T | null
  error: { code: string | null; message: string | null } | null
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null

  constructor(status: number, code: string | null, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export const ACCESS_TOKEN_KEY = 'dasell.accessToken'

type Params = Record<string, string | number | boolean | null | undefined>

export async function apiGet<T>(path: string, params: Params = {}, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) query.set(key, String(value))
  }
  const url = `/api/v1${path}${query.size > 0 ? `?${query}` : ''}`

  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = localStorage.getItem(ACCESS_TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(url, { headers, signal })
  } catch (e) {
    if (signal?.aborted) throw e
    throw new ApiError(0, null, '서버 연결 실패')
  }

  const body = (await res.json().catch(() => null)) as GlobalResponse<T> | null
  const error = body?.error
  if (!res.ok || error?.code) {
    throw new ApiError(res.status, error?.code ?? null, error?.message ?? `요청 실패 (${res.status})`)
  }
  if (!body || body.data === null) {
    throw new ApiError(res.status, null, '응답 형식 오류')
  }
  return body.data
}
