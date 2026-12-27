import { CATEGORIES } from './categories'
import { DEFAULT_RADIUS_KM, RADIUS_OPTIONS } from './labels'
import type { ListingFilters } from './types'

// 필터는 주소(검색 파라미터)에 둔다. 웹에서 새로고침, 뒤로 가기, 링크 공유 때 그대로 남는다
export type FilterParams = { radius?: string; category?: string; onSale?: string; q?: string }

/** 백엔드 GET /listings q의 최대 길이 (@Size(max = 50)) */
export const QUERY_MAX = 50

/** 검색어를 서버에 보낼 모양으로. 앞뒤 공백 제거, 50자까지, 비면 null */
export function normalizeQuery(text: string | null | undefined): string | null {
  const q = (text ?? '').trim().slice(0, QUERY_MAX).trim()
  return q ? q : null
}

export function filtersFromParams(params: FilterParams): ListingFilters {
  const radius = Number(params.radius)
  const category = Number(params.category)
  return {
    radiusKm: (RADIUS_OPTIONS as readonly number[]).includes(radius) ? radius : DEFAULT_RADIUS_KM,
    categoryId: CATEGORIES.some((c) => c.id === category) ? category : null,
    onSaleOnly: params.onSale === '1',
    q: normalizeQuery(params.q),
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
    q: filters.q ?? undefined,
  }
}
