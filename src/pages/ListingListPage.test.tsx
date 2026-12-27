import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ListingSummary } from '../features/listings/types'
import { fail, mockApi, ok, renderApp } from '../test/render'
import { scrollToEnd } from '../test/setup'

const listing = (id: number, patch: Partial<ListingSummary> = {}): ListingSummary => ({
  id,
  title: `매물 ${id}`,
  price: 58_000,
  saleType: 'FIXED',
  status: 'ON_SALE',
  regionName: '망원동',
  createdAt: new Date(Date.now() - 12 * 60_000).toISOString(),
  ...patch,
})

describe('매물 목록', () => {
  it('카드에 제목, 가격, 동네, 등록 시각을 보여 주고 상세로 이어진다', async () => {
    mockApi(() =>
      ok({
        items: [
          listing(2, { title: '레오폴드 FC750R 갈축' }),
          listing(1, { title: '이케아 포엥 암체어', price: 35_000, status: 'RESERVED' }),
        ],
        nextCursor: null,
      }),
    )
    renderApp('/')

    const card = await screen.findByRole('link', { name: /레오폴드 FC750R 갈축/ })
    expect(card).toHaveAttribute('href', '/listings/2')
    expect(card).toHaveTextContent('58,000원')
    expect(card).toHaveTextContent('망원동 · 12분 전')
    expect(screen.getByRole('link', { name: /이케아 포엥 암체어/ })).toHaveTextContent('예약 중')
  })

  it('필터를 바꾸면 그 조건으로 다시 찾는다', async () => {
    const calls = mockApi(() => ok({ items: [listing(1)], nextCursor: null }))
    renderApp('/')
    await screen.findByText('매물 1')
    expect(calls.at(-1)?.searchParams.get('radiusKm')).toBe('3')

    fireEvent.click(screen.getByRole('button', { name: '5km' }))
    await waitFor(() => expect(calls.at(-1)?.searchParams.get('radiusKm')).toBe('5'))

    fireEvent.click(screen.getByRole('button', { name: '디지털기기' }))
    await waitFor(() => expect(calls.at(-1)?.searchParams.get('categoryId')).toBe('1'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('내 동네 5km 안 · 디지털기기')

    fireEvent.click(screen.getByRole('checkbox', { name: '판매 중만' }))
    await waitFor(() => expect(calls.at(-1)?.searchParams.get('onSaleOnly')).toBe('true'))
  })

  it('주소의 필터로 시작한다', async () => {
    const calls = mockApi(() => ok({ items: [], nextCursor: null }))
    renderApp('/?radius=10&category=3&onSale=1')
    await screen.findByText('매물 없음')
    const params = calls[0].searchParams
    expect(params.get('radiusKm')).toBe('10')
    expect(params.get('categoryId')).toBe('3')
    expect(params.get('onSaleOnly')).toBe('true')
    expect(screen.getByRole('button', { name: '10km' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('목록 끝까지 내리면 nextCursor로 다음 페이지를 붙이고, 마지막이면 멈춘다', async () => {
    const calls = mockApi((url) =>
      url.searchParams.get('cursor') === '21'
        ? ok({ items: [listing(20)], nextCursor: null })
        : ok({ items: [listing(22), listing(21)], nextCursor: 21 }),
    )
    renderApp('/')
    await screen.findByText('매물 22')
    expect(calls).toHaveLength(1)

    act(() => scrollToEnd())
    expect(await screen.findByText('매물 20')).toBeInTheDocument()
    expect(screen.getByText('매물 22')).toBeInTheDocument()
    expect(calls.at(-1)?.searchParams.get('cursor')).toBe('21')

    act(() => scrollToEnd())
    expect(calls).toHaveLength(2)
    expect(screen.queryByRole('button', { name: '더 보기' })).not.toBeInTheDocument()
  })

  it('더 불러올 매물이 없는데 끝까지 내리면 토스트를 잠깐 띄운다', async () => {
    mockApi((url) =>
      url.searchParams.get('cursor') === '21'
        ? ok({ items: [listing(20)], nextCursor: null })
        : ok({ items: [listing(22), listing(21)], nextCursor: 21 }),
    )
    renderApp('/')
    await screen.findByText('매물 22')
    act(() => scrollToEnd())
    await screen.findByText('매물 20')
    expect(screen.queryByText('더 이상 매물 없음')).not.toBeInTheDocument()

    act(() => scrollToEnd())
    expect(screen.getByText('더 이상 매물 없음')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('더 이상 매물 없음')).not.toBeInTheDocument(), { timeout: 3000 })
  })

  it('첫 페이지가 전부이고 내리지 않았으면 토스트를 띄우지 않는다', async () => {
    mockApi(() => ok({ items: [listing(1)], nextCursor: null }))
    renderApp('/')
    await screen.findByText('매물 1')
    act(() => scrollToEnd())
    expect(screen.queryByText('더 이상 매물 없음')).not.toBeInTheDocument()
  })

  it('동네가 없으면 동네 설정 필요를 보여 준다', async () => {
    mockApi(() => fail(400, 'U4001', '동네를 먼저 설정해 주세요.'))
    renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('동네 설정 필요')
  })

  it('로그인이 안 됐으면 로그인 필요를 보여 준다', async () => {
    mockApi(() => fail(401, 'C4011', '인증 정보가 유효하지 않습니다.'))
    renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('로그인 필요')
  })
})
