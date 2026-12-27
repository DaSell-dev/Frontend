import * as Location from 'expo-location'
import { Platform } from 'react-native'

export type Place = { lat: number; lng: number; accuracyM: number | null; name: string | null }

export type PlaceResult =
  | { kind: 'ok'; place: Place }
  /** canAskAgain이 false면 앱에서 다시 물을 수 없어 설정 앱으로 보내야 한다 */
  | { kind: 'denied'; canAskAgain: boolean }
  | { kind: 'failed' }

/**
 * 현재 위치와 동네 이름. 동네 이름은 reverseGeocodeAsync로 채우는데,
 * SDK 58 문서상 Android·iOS만 지원하고 웹 구현은 GeocoderError를 던져서 웹에서는 부르지 않는다(사용자가 직접 입력)
 */
export async function getCurrentPlace(): Promise<PlaceResult> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync()
    if (perm.status !== 'granted') return { kind: 'denied', canAskAgain: perm.canAskAgain }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
    const { latitude: lat, longitude: lng, accuracy } = pos.coords
    return { kind: 'ok', place: { lat, lng, accuracyM: accuracy ?? null, name: await placeName(lat, lng) } }
  } catch {
    return { kind: 'failed' }
  }
}

async function placeName(latitude: number, longitude: number): Promise<string | null> {
  if (Platform.OS === 'web') return null
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude, longitude })
    // 한국 주소에서 동 이름은 district(subLocality)에 온다. 없으면 구, 시 순서
    return a?.district || a?.subregion || a?.city || null
  } catch {
    return null
  }
}
