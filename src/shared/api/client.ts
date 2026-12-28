import { getAccessToken } from './token'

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

// 앱(실기기)에서는 localhost가 폰 자신이라 .env.local에 PC의 IP를 넣는다. 예: http://192.168.0.10:8080
export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '')

type Params = Record<string, string | number | boolean | null | undefined>

export function buildUrl(path: string, params: Params = {}): string {
  const query = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&')
  return `${API_BASE_URL}/api/v1${path}${query ? `?${query}` : ''}`
}

export async function apiGet<T>(path: string, params: Params = {}, signal?: AbortSignal): Promise<T> {
  return request<T>(buildUrl(path, params), { method: 'GET' }, signal)
}

/** 본문이 있는 요청 (PUT, POST, PATCH). 본문은 JSON */
export async function apiSend<T>(method: 'POST' | 'PUT' | 'PATCH', path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  return request<T>(buildUrl(path), { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }, signal)
}

type Init = { method: string; body?: string; headers?: Record<string, string> }

async function request<T>(url: string, init: Init, signal?: AbortSignal): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json', ...init.headers }
  const token = await getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(url, { ...init, headers, signal })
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
