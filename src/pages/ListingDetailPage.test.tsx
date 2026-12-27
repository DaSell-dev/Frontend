import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ListingDetail } from '../features/listings/types'
import { fail, mockApi, ok, renderApp } from '../test/render'

const detail: ListingDetail = {
  id: 7,
  sellerId: 3,
  categoryId: 1,
  title: '레오폴드 FC750R 갈축',
  description: '작년 봄에 사서 회사에서만 썼어요.\n키캡 번들이랑 박스 있어요.',
  price: 58_000,
  saleType: 'FIXED',
  status: 'ON_SALE',
  regionName: '망원동',
  createdAt: new Date(Date.now() - 12 * 60_000).toISOString(),
}

describe('매물 상세', () => {
  it('제목, 가격, 카테고리·동네·시각, 설명을 보여 준다', async () => {
    const calls = mockApi(() => ok(detail))
    renderApp('/listings/7')

    expect(await screen.findByRole('heading', { level: 1, name: '레오폴드 FC750R 갈축' })).toBeInTheDocument()
    expect(calls[0].pathname).toBe('/api/v1/listings/7')
    expect(screen.getByText('58,000원')).toBeInTheDocument()
    expect(screen.getByText('디지털기기 · 망원동 · 12분 전')).toBeInTheDocument()
    expect(screen.getByText(/키캡 번들이랑 박스 있어요/)).toBeInTheDocument()
    expect(screen.queryByText('판매 중')).not.toBeInTheDocument()
  })

  it('판매 중이 아니면 상태와 경매 여부를 붙인다', async () => {
    mockApi(() => ok({ ...detail, status: 'SOLD', saleType: 'AUCTION' }))
    renderApp('/listings/7')
    expect(await screen.findByText('거래 완료')).toBeInTheDocument()
    expect(screen.getByText('경매')).toBeInTheDocument()
  })

  it('없는 매물이면 매물 없음과 목록으로 가는 링크를 보여 준다', async () => {
    mockApi(() => fail(404, 'L4041', '매물을 찾을 수 없습니다.'))
    renderApp('/listings/999')
    expect(await screen.findByRole('alert')).toHaveTextContent('매물 없음')
    expect(screen.getByRole('link', { name: '목록으로' })).toHaveAttribute('href', '/')
  })

  it('숫자가 아닌 번호는 요청하지 않는다', async () => {
    const calls = mockApi(() => ok(detail))
    renderApp('/listings/abc')
    expect(await screen.findByRole('alert')).toHaveTextContent('매물 없음')
    expect(calls).toHaveLength(0)
  })
})
