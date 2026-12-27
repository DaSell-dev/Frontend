import { Link, useParams } from 'react-router'
import { useListing } from '../features/listings/api'
import { categoryName } from '../features/listings/categories'
import { STATUS_LABEL } from '../features/listings/labels'
import type { ListingDetail } from '../features/listings/types'
import { AppHeader } from '../shared/AppHeader'
import { ApiError } from '../shared/api/client'
import { formatTimeAgo, formatWon } from '../shared/format'
import { Icon } from '../shared/Icon'
import { ErrorMessage } from '../shared/StatusMessage'
import './ListingDetailPage.css'

export function ListingDetailPage() {
  const { id } = useParams()
  const listingId = Number(id)
  const query = useListing(listingId)
  const invalidId = !Number.isSafeInteger(listingId) || listingId <= 0

  return (
    <>
      <AppHeader hideOnMobile />
      <div className="detail-page">
        {(invalidId || query.isError) && (
          <>
            <BackLink />
            <ErrorMessage
              error={invalidId ? new ApiError(404, null, '매물 없음') : query.error}
              onRetry={() => query.refetch()}
            />
          </>
        )}
        {!invalidId && query.isPending && (
          <>
            <BackLink />
            <p className="detail-page__loading" role="status">불러오는 중</p>
          </>
        )}
        {query.data && <ListingDetailView listing={query.data} />}
      </div>
    </>
  )
}

function BackLink() {
  return (
    <Link to="/" className="detail-back" aria-label="목록으로">
      <Icon name="back" />
    </Link>
  )
}

function ListingDetailView({ listing }: { listing: ListingDetail }) {
  const category = categoryName(listing.categoryId)
  const meta = [category, listing.regionName, formatTimeAgo(listing.createdAt)].filter(Boolean).join(' · ')

  return (
    <article className="detail">
      {/* 매물 이미지 API가 아직 없어 사진 자리만 둔다 */}
      <div className="detail__photo">
        <BackLink />
      </div>
      <div className="detail__info">
        <div className="detail__tags">
          {listing.status !== 'ON_SALE' && <span className="badge badge--gray">{STATUS_LABEL[listing.status]}</span>}
          {listing.saleType === 'AUCTION' && <span className="badge badge--live">경매</span>}
        </div>
        <h1 className="detail__title">{listing.title}</h1>
        <p className="detail__meta">{meta}</p>
        <p className="detail__price num">{formatWon(listing.price)}</p>
        <p className="detail__desc">{listing.description}</p>
      </div>
    </article>
  )
}
