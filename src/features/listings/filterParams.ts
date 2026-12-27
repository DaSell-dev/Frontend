import { CATEGORIES } from './categories'
import { DEFAULT_RADIUS_KM, RADIUS_OPTIONS } from './labels'
import type { ListingFilters } from './types'

// 필터는 주소(검색 파라미터)에 둔다. 웹에서 새로고침, 뒤로 가기, 링크 공유 때 그대로 남는다
export type FilterParams = { radius?: string; category?: string; onSale?: string }

/** defaultRadiusKm: 주소에 거리가 없을 때 쓸 값. 동네 설정에서 고른 '보여줄 거리' */
export function filtersFromParams(params: FilterParams, defaultRadiusKm: number = DEFAULT_RADIUS_KM): ListingFilters {
  const radius = Number(params.radius)
  const category = Number(params.category)
  return {
    radiusKm: (RADIUS_OPTIONS as readonly number[]).includes(radius) ? radius : defaultRadiusKm,
    categoryId: CATEGORIES.some((c) => c.id === category) ? category : null,
    onSaleOnly: params.onSale === '1',
  }
}

/** 기본값은 주소에서 뺀다. undefined는 expo-router setParams에서 파라미터 삭제 */
export function filtersToParams(
  filters: ListingFilters,
  defaultRadiusKm: number = DEFAULT_RADIUS_KM,
): { radius: string | undefined; category: string | undefined; onSale: string | undefined } {
  return {
    radius: filters.radiusKm !== defaultRadiusKm ? String(filters.radiusKm) : undefined,
    category: filters.categoryId !== null ? String(filters.categoryId) : undefined,
    onSale: filters.onSaleOnly ? '1' : undefined,
  }
}
