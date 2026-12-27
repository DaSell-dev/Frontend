import { useSearchParams } from 'react-router'
import { ListingCard } from '../features/listings/ListingCard'
import { ListingFilterPanel } from '../features/listings/ListingFilterPanel'
import { useListings } from '../features/listings/api'
import { categoryName } from '../features/listings/categories'
import { filtersFromParams, filtersToParams } from '../features/listings/filterParams'
import { AppHeader } from '../shared/AppHeader'
import { EmptyMessage, ErrorMessage } from '../shared/StatusMessage'
import './ListingListPage.css'

export function ListingListPage() {
  const [params, setParams] = useSearchParams()
  const filters = filtersFromParams(params)
  const query = useListings(filters)
  const items = query.data?.pages.flatMap((p) => p.items) ?? []
  const category = filters.categoryId === null ? null : categoryName(filters.categoryId)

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

          {query.hasNextPage && (
            <div className="list-page__more">
              <button
                type="button"
                className="btn btn--line"
                disabled={query.isFetchingNextPage}
                onClick={() => query.fetchNextPage()}
              >
                {query.isFetchingNextPage ? '불러오는 중' : '더 보기'}
              </button>
            </div>
          )}
        </main>
      </div>
    </>
  )
}
