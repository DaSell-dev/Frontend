import { fireEvent, screen } from '@testing-library/react-native'
import { fail, mockApi, ok, renderWithQuery } from '../../test/render'
import { ListingDetailView } from './ListingDetailView'

jest.mock('../../shared/api/token', () => ({ getAccessToken: async () => null }))
afterEach(() => jest.restoreAllMocks())

const detail = (over = {}) => ({
  id: 7, title: '레오폴드 FC750R 갈축', price: 58000, saleType: 'FIXED', status: 'ON_SALE', regionName: '망원동',
  createdAt: new Date(Date.now() - 12 * 60_000).toISOString(), sellerId: 2, categoryId: 1,
  description: '작년 봄에 사서 회사에서만 썼어요.', ...over,
})

describe('매물 상세', () => {
  it('제목, 가격, 카테고리·동네·시각, 설명을 보여 준다', async () => {
    const calls = mockApi(() => ok(detail()))
    await renderWithQuery(<ListingDetailView id={7} onBack={jest.fn()} />)
    expect(await screen.findByText('레오폴드 FC750R 갈축')).toBeOnTheScreen()
    expect(screen.getByText('58,000원')).toBeOnTheScreen()
    expect(screen.getByText('디지털기기 · 망원동 · 12분 전')).toBeOnTheScreen()
    expect(screen.getByText('작년 봄에 사서 회사에서만 썼어요.')).toBeOnTheScreen()
    expect(calls[0].pathname).toBe('/api/v1/listings/7')
  })

  it('판매 중이 아니면 상태와 경매 여부를 붙인다', async () => {
    mockApi(() => ok(detail({ status: 'SOLD', saleType: 'AUCTION' })))
    await renderWithQuery(<ListingDetailView id={7} onBack={jest.fn()} />)
    expect(await screen.findByText('거래 완료')).toBeOnTheScreen()
    expect(screen.getByText('경매')).toBeOnTheScreen()
  })

  it('없는 매물이면 매물 없음, 뒤로 가기는 목록으로', async () => {
    mockApi(() => fail(404, 'L4041', '매물을 찾을 수 없습니다'))
    const onBack = jest.fn()
    await renderWithQuery(<ListingDetailView id={999} onBack={onBack} />)
    expect(await screen.findByText('매물 없음')).toBeOnTheScreen()
    await fireEvent.press(screen.getByLabelText('목록으로'))
    expect(onBack).toHaveBeenCalled()
  })

  it('숫자가 아닌 번호는 요청하지 않는다', async () => {
    const calls = mockApi(() => ok(detail()))
    await renderWithQuery(<ListingDetailView id={Number('abc')} onBack={jest.fn()} />)
    expect(await screen.findByText('매물 없음')).toBeOnTheScreen()
    expect(calls).toHaveLength(0)
  })
})
