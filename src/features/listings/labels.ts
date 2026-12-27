import type { ListingStatus } from './types'

/** 매물 상태 표기. 판매 중이 아니면 카드 사진 위에 붙는다 */
export const STATUS_LABEL: Record<ListingStatus, string> = {
  ON_SALE: '판매 중',
  RESERVED: '예약 중',
  PAYING: '예약 중',
  IN_TRADE: '예약 중',
  SOLD: '거래 완료',
  CLOSED: '판매 종료',
}

export const RADIUS_OPTIONS = [1, 3, 5, 10] as const
export const DEFAULT_RADIUS_KM = 3
