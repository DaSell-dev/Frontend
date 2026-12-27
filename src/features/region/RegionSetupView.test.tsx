import { fireEvent, screen } from '@testing-library/react-native'
import * as Location from 'expo-location'
import { Platform } from 'react-native'
import { saveRadius } from '../../shared/radiusPref'
import { fail, mockApi, ok, renderWithQuery } from '../../test/render'
import { RegionSetupView } from './RegionSetupView'

jest.mock('../../shared/api/token', () => ({ getAccessToken: async () => null }))
jest.mock('../../shared/radiusPref', () => ({ saveRadius: jest.fn(), getSavedRadius: () => null }))
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
}))

const loc = jest.mocked(Location)
const POS = { coords: { latitude: 37.5563, longitude: 126.9019, accuracy: 35.4 } } as Location.LocationObject

function grant(district: string | null = '망원동') {
  loc.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true } as Location.LocationPermissionResponse)
  loc.getCurrentPositionAsync.mockResolvedValue(POS)
  loc.reverseGeocodeAsync.mockResolvedValue([{ district } as Location.LocationGeocodedAddress])
}

beforeEach(() => jest.clearAllMocks())
afterEach(() => {
  jest.restoreAllMocks()
})

describe('동네 설정', () => {
  it('현재 위치와 동네 이름을 PUT으로 저장하고, 거리 저장·목록 무효화 뒤 이동한다', async () => {
    grant()
    const calls: { url: string; init: RequestInit }[] = []
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      calls.push({ url: String(url), init: init as RequestInit })
      return { ok: true, status: 200, json: async () => ({ data: { regionName: '망원동', lat: 37.5563, lng: 126.9019 }, error: null }) } as Response
    })
    const onDone = jest.fn()
    const { client } = await renderWithQuery(<RegionSetupView initialRadiusKm={3} onDone={onDone} />)
    const invalidate = jest.spyOn(client, 'invalidateQueries')

    expect(screen.getByText('현재 위치 필요')).toBeOnTheScreen()
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))
    expect(await screen.findByText('위도 37.55630 · 경도 126.90190 · 오차 35m')).toBeOnTheScreen()
    expect(screen.getByLabelText('동네 이름').props.value).toBe('망원동')

    await fireEvent.press(screen.getByText('5km'))
    await fireEvent.press(screen.getByText('망원동으로 시작'))
    await screen.findByText('망원동으로 시작')

    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('http://localhost:8080/api/v1/users/me/region')
    expect(calls[0].init.method).toBe('PUT')
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ regionName: '망원동', lat: 37.5563, lng: 126.9019 })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['listings'] })
    expect(saveRadius).toHaveBeenCalledWith(5)
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('위치 권한을 거부하면 위치 권한 없음, 저장 버튼은 막힌다', async () => {
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: true } as Location.LocationPermissionResponse)
    await renderWithQuery(<RegionSetupView initialRadiusKm={3} onDone={jest.fn()} />)
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))

    expect(await screen.findByText('위치 권한 없음')).toBeOnTheScreen()
    expect(screen.getByText('위치 권한 허용 필요')).toBeOnTheScreen()
    expect(loc.getCurrentPositionAsync).not.toHaveBeenCalled()
    await fireEvent.changeText(screen.getByLabelText('동네 이름'), '망원동')
    expect(screen.getByText('현재 위치 필요')).toBeOnTheScreen()
    expect(screen.getByRole('button', { name: '망원동으로 시작' })).toBeDisabled()

    // 다시 요청은 권한을 다시 묻는다
    await fireEvent.press(screen.getByText('다시 요청'))
    expect(loc.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(2)
  })

  it('다시 묻지 않음으로 거부했으면(앱) 설정 열기 버튼', async () => {
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: false } as Location.LocationPermissionResponse)
    await renderWithQuery(<RegionSetupView initialRadiusKm={3} onDone={jest.fn()} />)
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))
    expect(await screen.findByText('설정 열기')).toBeOnTheScreen()
    expect(screen.getByText('설정 앱의 위치 권한 필요')).toBeOnTheScreen()
  })

  it('위치를 못 받으면 위치 확인 실패와 다시 가져오기', async () => {
    loc.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted', canAskAgain: true } as Location.LocationPermissionResponse)
    loc.getCurrentPositionAsync.mockRejectedValue(new Error('timeout'))
    await renderWithQuery(<RegionSetupView initialRadiusKm={3} onDone={jest.fn()} />)
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))
    expect(await screen.findByText('위치 확인 실패')).toBeOnTheScreen()
    expect(screen.getByText('다시 가져오기')).toBeOnTheScreen()
  })

  it('웹은 동네 이름을 자동으로 못 채워서 직접 입력한다 (reverseGeocode 미지원)', async () => {
    jest.replaceProperty(Platform, 'OS', 'web')
    grant()
    const calls = mockApi(() => ok({ regionName: '서교동', lat: 37.5563, lng: 126.9019 }))
    const onDone = jest.fn()
    await renderWithQuery(<RegionSetupView initialRadiusKm={3} onDone={onDone} />)
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))
    await screen.findByText(/^위도 37.55630/)
    expect(loc.reverseGeocodeAsync).not.toHaveBeenCalled()
    expect(screen.getByLabelText('동네 이름').props.value).toBe('')
    expect(screen.getByText('동네 이름 필요')).toBeOnTheScreen()

    await fireEvent.changeText(screen.getByLabelText('동네 이름'), '  서교동 ')
    await fireEvent.press(screen.getByText('서교동으로 시작'))
    await screen.findByText('서교동으로 시작')
    expect(calls[0].pathname).toBe('/api/v1/users/me/region')
    expect(onDone).toHaveBeenCalled()
  })

  it('직접 쓴 동네 이름은 위치를 가져와도 덮지 않는다', async () => {
    grant('망원동')
    await renderWithQuery(<RegionSetupView initialRadiusKm={10} onDone={jest.fn()} />)
    await fireEvent.changeText(screen.getByLabelText('동네 이름'), '합정동')
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))
    await screen.findByText(/^위도/)
    expect(screen.getByLabelText('동네 이름').props.value).toBe('합정동')
    expect(screen.getByRole('button', { name: '10km' })).toBeSelected()
  })

  it('저장이 실패하면 서버 메시지를 보여 주고 이동하지 않는다', async () => {
    grant()
    mockApi(() => fail(400, 'C4001', 'regionName: 100자 이하'))
    const onDone = jest.fn()
    await renderWithQuery(<RegionSetupView initialRadiusKm={3} onDone={onDone} />)
    await fireEvent.press(screen.getByText('현재 위치 가져오기'))
    await screen.findByText(/^위도/)
    await fireEvent.press(screen.getByText('망원동으로 시작'))
    expect(await screen.findByText('저장 실패')).toBeOnTheScreen()
    expect(screen.getByText('regionName: 100자 이하')).toBeOnTheScreen()
    expect(onDone).not.toHaveBeenCalled()
    expect(saveRadius).not.toHaveBeenCalled()
  })
})
