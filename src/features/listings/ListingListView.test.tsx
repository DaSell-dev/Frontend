import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { fail, mockApi, ok, renderWithQuery } from '../../test/render'
import { ListingListView } from './ListingListView'
import type { ListingFilters, ListingSummary } from './types'

jest.mock('../../shared/api/token', () => ({ getAccessToken: async () => null }))
afterEach(() => jest.restoreAllMocks())

const DEFAULT: ListingFilters = { radiusKm: 3, categoryId: null, onSaleOnly: false }
const item = (id: number, over: Partial<ListingSummary> = {}): ListingSummary => ({
  id, title: `매물 ${id}`, price: 55000, saleType: 'FIXED', status: 'ON_SALE', regionName: '망원동',
  createdAt: new Date(Date.now() - 12 * 60_000).toISOString(), ...over,
})

describe('매물 목록', () => {
  it('카드에 제목, 가격, 동네, 등록 시각을 보여 주고 누르면 상세로 간다', async () => {
    mockApi(() => ok({ items: [item(7, { title: '레오폴드 FC750R' })], nextCursor: null }))
    const onOpen = jest.fn()
    await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={onOpen} onSetRegion={jest.fn()} />)

    expect(await screen.findByText('레오폴드 FC750R')).toBeOnTheScreen()
    expect(screen.getByText('55,000원')).toBeOnTheScreen()
    expect(screen.getByText('망원동 · 12분 전')).toBeOnTheScreen()
    await fireEvent.press(screen.getByLabelText('레오폴드 FC750R, 55,000원'))
    expect(onOpen).toHaveBeenCalledWith(7)
  })

  it('판매 중이 아니면 상태를, 경매면 경매 배지를 붙인다', async () => {
    mockApi(() => ok({ items: [item(1, { status: 'RESERVED' }), item(2, { saleType: 'AUCTION' })], nextCursor: null }))
    await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={jest.fn()} onSetRegion={jest.fn()} />)
    expect(await screen.findByText('예약 중')).toBeOnTheScreen()
    expect(screen.getByText('경매')).toBeOnTheScreen()
  })

  it('필터 조건으로 찾고, 바꾸면 바뀐 필터를 알린다', async () => {
    const calls = mockApi(() => ok({ items: [], nextCursor: null }))
    const onChange = jest.fn()
    await renderWithQuery(
      <ListingListView filters={{ radiusKm: 5, categoryId: 2, onSaleOnly: true }} onChangeFilters={onChange} onOpen={jest.fn()} onSetRegion={jest.fn()} />,
    )
    await screen.findByText('매물 없음')
    expect(calls[0].pathname).toBe('/api/v1/listings')
    expect(calls[0].query).toEqual({ radiusKm: '5', categoryId: '2', onSaleOnly: 'true', size: '20' })
    expect(screen.getByText('내 동네 5km 안 · 생활가전')).toBeOnTheScreen()

    await fireEvent.press(screen.getByText('10km'))
    expect(onChange).toHaveBeenLastCalledWith({ radiusKm: 10, categoryId: 2, onSaleOnly: true })
    await fireEvent.press(screen.getByText('판매 중만'))
    expect(onChange).toHaveBeenLastCalledWith({ radiusKm: 5, categoryId: 2, onSaleOnly: false })
    await fireEvent.press(screen.getByText('도서'))
    expect(onChange).toHaveBeenLastCalledWith({ radiusKm: 5, categoryId: 5, onSaleOnly: true })
  })

  it('끝에 닿으면 nextCursor로 다음 페이지를 붙이고, 마지막이면 더 부르지 않는다', async () => {
    const calls = mockApi((url) =>
      url.query.cursor === '10'
        ? ok({ items: [item(9)], nextCursor: null })
        : ok({ items: [item(11), item(10)], nextCursor: 10 }),
    )
    await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={jest.fn()} onSetRegion={jest.fn()} />)
    await screen.findByText('매물 11')

    const list = screen.getByTestId('listing-list')
    await fireEvent(list, 'onEndReached')
    expect(await screen.findByText('매물 9')).toBeOnTheScreen()
    expect(calls[1].query.cursor).toBe('10')

    await fireEvent(list, 'onEndReached')
    expect(await screen.findByText('마지막 매물')).toBeOnTheScreen()
    expect(calls).toHaveLength(2)
  })

  it('첫 페이지가 전부면 마지막 매물 표시를 하지 않는다', async () => {
    mockApi(() => ok({ items: [item(1)], nextCursor: null }))
    await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={jest.fn()} onSetRegion={jest.fn()} />)
    await screen.findByText('매물 1')
    await fireEvent(screen.getByTestId('listing-list'), 'onEndReached')
    expect(screen.queryByText('마지막 매물')).toBeNull()
  })

  it('동네가 없으면 동네 설정 필요와 동네 설정 버튼, 로그인이 안 됐으면 로그인 필요', async () => {
    mockApi(() => fail(400, 'U4001', '동네를 먼저 설정해 주세요'))
    const onSetRegion = jest.fn()
    const first = await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={jest.fn()} onSetRegion={onSetRegion} />)
    expect(await screen.findByText('동네 설정 필요')).toBeOnTheScreen()
    // 위쪽 막대의 동네 설정 + 오류 안의 동네 설정
    const buttons = screen.getAllByRole('button', { name: '동네 설정' })
    expect(buttons).toHaveLength(2)
    await fireEvent.press(buttons[1])
    await fireEvent.press(buttons[0])
    expect(onSetRegion).toHaveBeenCalledTimes(2)
    await first.unmount()
    jest.restoreAllMocks()

    mockApi(() => fail(401, 'A4011', '로그인이 필요합니다'))
    await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={jest.fn()} onSetRegion={jest.fn()} />)
    expect(await screen.findByText('로그인 필요')).toBeOnTheScreen()
    expect(screen.getAllByRole('button', { name: '동네 설정' })).toHaveLength(1)
  })

  it('서버 연결이 안 되면 다시 불러오기 버튼으로 재시도한다', async () => {
    let n = 0
    jest.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      if (n++ === 0) throw new TypeError('network')
      return { ok: true, status: 200, json: async () => ({ data: { items: [item(3)], nextCursor: null }, error: null }) } as Response
    })
    await renderWithQuery(<ListingListView filters={DEFAULT} onChangeFilters={jest.fn()} onOpen={jest.fn()} onSetRegion={jest.fn()} />)
    await fireEvent.press(await screen.findByText('다시 불러오기'))
    await waitFor(() => expect(screen.getByText('매물 3')).toBeOnTheScreen())
  })
})
