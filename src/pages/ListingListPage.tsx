import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ListingCard } from '../features/listings/ListingCard'
import { ListingFilterPanel } from '../features/listings/ListingFilterPanel'
import { useListings } from '../features/listings/api'
import { categoryName } from '../features/listings/categories'
import { filtersFromParams, filtersToParams } from '../features/listings/filterParams'
import { AppHeader } from '../shared/AppHeader'
import { InfiniteScrollTrigger } from '../shared/InfiniteScrollTrigger'
import { EmptyMessage, ErrorMessage } from '../shared/StatusMessage'
import { Toast } from '../shared/Toast'
import './ListingListPage.css'

export function ListingListPage() {
  const [params, setParams] = useSearchParams()
  const filters = filtersFromParams(params)
  const query = useListings(filters)
  const items = query.data?.pages.flatMap((p) => p.items) ?? []
  const category = filters.categoryId === null ? null : categoryName(filters.categoryId)
  const [toast, setToast] = useState<string | null>(null)
  const hideToast = useCallback(() => setToast(null), [])

  // 끝에 닿으면 다음 페이지를 부르고, 더 없으면 토스트를 띄운다.
  // 첫 페이지가 한 화면에 다 들어오면 사용자가 내린 게 아니라서 띄우지 않는다
  const handleReachEnd = () => {
    if (query.hasNextPage) {
      if (!query.isFetchingNextPage) query.fetchNextPage()
    } else if ((query.data?.pages.length ?? 0) > 1 || window.scrollY > 0) {
      setToast('더 이상 매물 없음')
    }
  }

  return (
    <>
      <AppHeader />
      <div className="list-page">
        <ListingFilterPanel filters={filters} onChange={(next) => setParams(filtersToParams(next))} />
        <main className="list-page__main">
          <div className="section-head">
            <h1>
              내 동네 {filters.radiusKm}km 안{category && ` · ${category}`}
            </h1>
            <span>최신순</span>
          </div>

          {query.isPending && <p className="list-page__loading" role="status">불러오는 중</p>}
          {query.isError && <ErrorMessage error={query.error} onRetry={() => query.refetch()} />}
          {query.isSuccess && items.length === 0 && (
            <EmptyMessage title="매물 없음" />
          )}

          {items.length > 0 && (
            <ul className="listing-grid">
              {items.map((listing) => (
                <li key={listing.id}>
                  <ListingCard listing={listing} />
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <InfiniteScrollTrigger loading={query.isFetchingNextPage} onReach={handleReachEnd} />
          )}
        </main>
      </div>
      <Toast message={toast} onDone={hideToast} />
    </>
  )
}
