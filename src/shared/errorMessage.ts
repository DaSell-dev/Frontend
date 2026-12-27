import { ApiError } from './api/client'

export interface ErrorView {
  title: string
  detail: string | null
  retryable: boolean
}

/** 오류를 화면 문구로 바꾼다. 상태는 명사로 쓴다 */
export function toErrorView(error: unknown): ErrorView {
  if (!(error instanceof ApiError)) return { title: '불러오기 실패', detail: null, retryable: true }
  if (error.status === 0) return { title: '서버 연결 실패', detail: null, retryable: true }
  if (error.status === 401) return { title: '로그인 필요', detail: null, retryable: false }
  if (error.code === 'U4001') return { title: '동네 설정 필요', detail: error.message, retryable: false }
  if (error.status === 404) return { title: '매물 없음', detail: null, retryable: false }
  return { title: '불러오기 실패', detail: error.message, retryable: error.status >= 500 }
}
