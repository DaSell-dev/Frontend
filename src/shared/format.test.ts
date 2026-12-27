import { describe, expect, it } from 'vitest'
import { formatTimeAgo, formatWon } from './format'

describe('formatWon', () => {
  it('원 단위 정수에 쉼표와 원을 붙인다', () => {
    expect(formatWon(55_000)).toBe('55,000원')
    expect(formatWon(1_000)).toBe('1,000원')
    expect(formatWon(412_000)).toBe('412,000원')
  })
})

describe('formatTimeAgo', () => {
  const now = new Date('2026-12-28T12:00:00Z')
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString()

  it.each([
    [30_000, '방금 전'],
    [12 * 60_000, '12분 전'],
    [3 * 3_600_000, '3시간 전'],
    [26 * 3_600_000, '어제'],
    [3 * 86_400_000, '3일 전'],
  ])('%ims 전은 %s', (ms, expected) => {
    expect(formatTimeAgo(ago(ms), now)).toBe(expected)
  })

  it('일주일이 넘으면 한국 날짜로 쓴다', () => {
    expect(formatTimeAgo('2026-12-10T16:00:00Z', now)).toBe('12월 11일')
    expect(formatTimeAgo('2025-03-01T00:00:00Z', now)).toBe('2025년 3월 1일')
  })
})
