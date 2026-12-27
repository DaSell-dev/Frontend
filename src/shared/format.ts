/** 원 단위 정수를 화면 표기로 바꾼다. 55000 → '55,000원' */
export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** 등록 시각을 '12분 전', '어제', '3일 전'처럼 바꾼다. 일주일이 넘으면 날짜로 쓴다 */
export function formatTimeAgo(iso: string, now: Date = new Date()): string {
  const then = new Date(iso)
  const diff = now.getTime() - then.getTime()
  if (diff < MINUTE) return '방금 전'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}분 전`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}시간 전`
  const days = Math.floor(diff / DAY)
  if (days === 1) return '어제'
  if (days < 7) return `${days}일 전`
  const parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(then)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const year = get('year')
  const nowYear = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric' })
    .formatToParts(now)
    .find((p) => p.type === 'year')?.value
  return year === nowYear ? `${get('month')}월 ${get('day')}일` : `${year}년 ${get('month')}월 ${get('day')}일`
}
