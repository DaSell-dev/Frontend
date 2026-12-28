import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { apiGet } from '../../shared/api/client'
import type { ListingDetail, ListingFilters, ListingPage } from './types'

const PAGE_SIZE = 20

export function fetchListings(filters: ListingFilters, cursor: number | undefined, signal?: AbortSignal) {
  return apiGet<ListingPage>(
    '/listings',
    {
      radiusKm: filters.radiusKm,
      categoryId: filters.categoryId,
      onSaleOnly: filters.onSaleOnly || undefined,
      q: filters.q ?? undefined,
      cursor,
      size: PAGE_SIZE,
    },
    signal,
  )
}

export function fetchListing(id: number, signal?: AbortSignal) {
  return apiGet<ListingDetail>(`/listings/${id}`, {}, signal)
}

export function useListings(filters: ListingFilters) {
  return useInfiniteQuery({
    queryKey: ['listings', filters],
    queryFn: ({ pageParam, signal }) => fetchListings(filters, pageParam, signal),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useListing(id: number) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: ({ signal }) => fetchListing(id, signal),
    enabled: Number.isSafeInteger(id) && id > 0,
  })
}
