import { describe, expect, it } from 'vitest'

describe('테스트 환경', () => {
  it('Vitest가 돈다', () => {
    expect((55_000).toLocaleString('ko-KR')).toBe('55,000')
  })
})
