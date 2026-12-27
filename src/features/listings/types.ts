// 백엔드 dev.dasell.listing.data.dto.response와 같은 모양. 원본은 백엔드 Swagger

export type ListingStatus = 'ON_SALE' | 'RESERVED' | 'PAYING' | 'IN_TRADE' | 'SOLD' | 'CLOSED'
export type SaleType = 'FIXED' | 'AUCTION'

/** 목록 한 줄 (ListingSummaryDto) */
export interface ListingSummary {
  id: number
  title: string
  price: number
  saleType: SaleType
  status: ListingStatus
  regionName: string
  createdAt: string
}

/** 상세 (ListingResponseDto) */
export interface ListingDetail extends ListingSummary {
  sellerId: number
  categoryId: number
  description: string
}

/** 커서 페이지. nextCursor가 null이면 마지막 페이지 */
export interface ListingPage {
  items: ListingSummary[]
  nextCursor: number | null
}

export interface ListingFilters {
  radiusKm: number
  categoryId: number | null
  onSaleOnly: boolean
  /** 제목 검색어. 앞뒤 공백을 뺀 1~50자, 없으면 null */
  q: string | null
}
