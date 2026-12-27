import { Link } from 'react-router'
import { formatTimeAgo, formatWon } from '../../shared/format'
import { STATUS_LABEL } from './labels'
import type { ListingSummary } from './types'

export function ListingCard({ listing, now }: { listing: ListingSummary; now?: Date }) {
  const { id, title, price, saleType, status, regionName, createdAt } = listing
  return (
    <Link to={`/listings/${id}`} className="listing-card">
      {/* 매물 이미지 API가 아직 없어 사진 자리만 둔다 */}
      <div className="listing-card__pic">
        {status !== 'ON_SALE' && <span className="listing-card__state">{STATUS_LABEL[status]}</span>}
      </div>
      <h3 className="listing-card__title">{title}</h3>
      <p className="listing-card__price num">{formatWon(price)}</p>
      <p className="listing-card__meta">
        {regionName} · {formatTimeAgo(createdAt, now)}
      </p>
      {saleType === 'AUCTION' && <span className="badge badge--live">경매</span>}
    </Link>
  )
}
