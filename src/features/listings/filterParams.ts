import { CATEGORIES } from './categories'
import { DEFAULT_RADIUS_KM, RADIUS_OPTIONS } from './labels'
import type { ListingFilters } from './types'

// 필터는 주소(검색 파라미터)에 둔다. 웹에서 새로고침, 뒤로 가기, 링크 공유 때 그대로 남는다
export type FilterParams = { radius?: string; category?: string; onSale?: string; q?: string }

export const KEYWORD_MAX = 50

/** 검색어 정리: 앞뒤 공백을 빼고 최대 50자. 비면 null */
export function normalizeKeyword(raw: string | null | undefined): string | null {
  const k = (raw ?? '').trim().slice(0, KEYWORD_MAX).trim()
  return k.length > 0 ? k : null
}

export function filtersFromParams(params: FilterParams): ListingFilters {
  const radius = Number(params.radius)
  const category = Number(params.category)
  return {
    radiusKm: (RADIUS_OPTIONS as readonly number[]).includes(radius) ? radius : DEFAULT_RADIUS_KM,
    categoryId: CATEGORIES.some((c) => c.id === category) ? category : null,
    onSaleOnly: params.onSale === '1',
    keyword: normalizeKeyword(params.q),
  }
}

/** 기본값은 주소에서 뺀다. undefined는 expo-router setParams에서 파라미터 삭제 */
export function filtersToParams(filters: ListingFilters): {
  radius: string | undefined
  category: string | undefined
  onSale: string | undefined
  q: string | undefined
} {
  return {
    radius: filters.radiusKm !== DEFAULT_RADIUS_KM ? String(filters.radiusKm) : undefined,
    category: filters.categoryId !== null ? String(filters.categoryId) : undefined,
    onSale: filters.onSaleOnly ? '1' : undefined,
    q: filters.keyword ?? undefined,
  }
}
