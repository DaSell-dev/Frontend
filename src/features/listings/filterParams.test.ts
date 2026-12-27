import { filtersFromParams, filtersToParams, normalizeQuery } from './filterParams'

describe('필터 ↔ 주소', () => {
  it('빈 주소는 기본값 (3km, 전체, 판매 중만 아님, 검색어 없음)', () => {
    expect(filtersFromParams({})).toEqual({ radiusKm: 3, categoryId: null, onSaleOnly: false, q: null })
  })

  it('허용하지 않는 값은 기본값으로', () => {
    expect(filtersFromParams({ radius: '7', category: '99', q: '   ' })).toEqual({ radiusKm: 3, categoryId: null, onSaleOnly: false, q: null })
  })

  it('왕복해도 같다', () => {
    const f = { radiusKm: 5, categoryId: 2, onSaleOnly: true, q: '레오폴드 키보드' }
    expect(filtersFromParams(filtersToParams(f) as Record<string, string>)).toEqual(f)
  })

  it('기본값은 주소에 남기지 않는다', () => {
    expect(filtersToParams({ radiusKm: 3, categoryId: null, onSaleOnly: false, q: null })).toEqual({
      radius: undefined, category: undefined, onSale: undefined, q: undefined,
    })
  })
})

describe('검색어 정리', () => {
  it('앞뒤 공백을 빼고, 비면 null', () => {
    expect(normalizeQuery('  키보드 ')).toBe('키보드')
    expect(normalizeQuery('')).toBeNull()
    expect(normalizeQuery(undefined)).toBeNull()
  })

  it('주소로 50자를 넘겨 들어와도 50자까지만 쓴다 (서버는 51자부터 400)', () => {
    expect(normalizeQuery('가'.repeat(60))).toHaveLength(50)
  })
})
