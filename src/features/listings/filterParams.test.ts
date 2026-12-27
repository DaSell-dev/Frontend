import { filtersFromParams, filtersToParams, normalizeKeyword } from './filterParams'

describe('필터 ↔ 주소', () => {
  it('빈 주소는 기본값 (3km, 전체, 판매 중만 아님)', () => {
    expect(filtersFromParams({})).toEqual({ radiusKm: 3, categoryId: null, onSaleOnly: false, keyword: null })
  })

  it('허용하지 않는 값은 기본값으로', () => {
    expect(filtersFromParams({ radius: '7', category: '99', q: '   ' })).toEqual({ radiusKm: 3, categoryId: null, onSaleOnly: false, keyword: null })
  })

  it('왕복해도 같다', () => {
    const f = { radiusKm: 5, categoryId: 2, onSaleOnly: true, keyword: '아이패드 미니' }
    expect(filtersFromParams(filtersToParams(f) as Record<string, string>)).toEqual(f)
  })

  it('기본값은 주소에 남기지 않는다', () => {
    expect(filtersToParams({ radiusKm: 3, categoryId: null, onSaleOnly: false, keyword: null })).toEqual({
      radius: undefined, category: undefined, onSale: undefined, q: undefined,
    })
  })

  it('검색어는 앞뒤 공백을 빼고 50자까지, 비면 null', () => {
    expect(normalizeKeyword('  키보드 ')).toBe('키보드')
    expect(normalizeKeyword('')).toBeNull()
    expect(normalizeKeyword(undefined)).toBeNull()
    expect(normalizeKeyword('가'.repeat(60))).toBe('가'.repeat(50))
  })
})
