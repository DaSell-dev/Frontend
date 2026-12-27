import { CATEGORIES } from './categories'
import { DEFAULT_RADIUS_KM, RADIUS_OPTIONS } from './labels'
import type { ListingFilters } from './types'

// 필터는 주소에 둔다. 새로고침, 뒤로 가기, 링크 공유 때 그대로 남는다
export function filtersFromParams(params: URLSearchParams): ListingFilters {
  const radius = Number(params.get('radius'))
  const category = Number(params.get('category'))
  return {
    radiusKm: (RADIUS_OPTIONS as readonly number[]).includes(radius) ? radius : DEFAULT_RADIUS_KM,
    categoryId: CATEGORIES.some((c) => c.id === category) ? category : null,
    onSaleOnly: params.get('onSale') === '1',
  }
}

export function filtersToParams(filters: ListingFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.radiusKm !== DEFAULT_RADIUS_KM) params.set('radius', String(filters.radiusKm))
  if (filters.categoryId !== null) params.set('category', String(filters.categoryId))
  if (filters.onSaleOnly) params.set('onSale', '1')
  return params
}
