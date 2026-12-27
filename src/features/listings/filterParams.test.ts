import { filtersFromParams, filtersToParams } from './filterParams'

describe('필터 ↔ 주소', () => {
  it('빈 주소는 기본값 (3km, 전체, 판매 중만 아님)', () => {
    expect(filtersFromParams({})).toEqual({ radiusKm: 3, categoryId: null, onSaleOnly: false })
  })

  it('허용하지 않는 값은 기본값으로', () => {
    expect(filtersFromParams({ radius: '7', category: '99' })).toEqual({ radiusKm: 3, categoryId: null, onSaleOnly: false })
  })

  it('왕복해도 같다', () => {
    const f = { radiusKm: 5, categoryId: 2, onSaleOnly: true }
    expect(filtersFromParams(filtersToParams(f) as Record<string, string>)).toEqual(f)
  })

  it('기본값은 주소에 남기지 않는다', () => {
    expect(filtersToParams({ radiusKm: 3, categoryId: null, onSaleOnly: false })).toEqual({
      radius: undefined, category: undefined, onSale: undefined,
    })
  })
})

describe('기본 거리 (동네 설정의 보여줄 거리)', () => {
  it('주소에 거리가 없으면 기본 거리를 쓰고, 기본 거리와 같으면 주소에서 뺀다', () => {
    expect(filtersFromParams({}, 5).radiusKm).toBe(5)
    expect(filtersFromParams({ radius: '1' }, 5).radiusKm).toBe(1)
    expect(filtersToParams({ radiusKm: 5, categoryId: null, onSaleOnly: false }, 5).radius).toBeUndefined()
    expect(filtersToParams({ radiusKm: 3, categoryId: null, onSaleOnly: false }, 5).radius).toBe('3')
  })
})
