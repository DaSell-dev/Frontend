import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

// 동네 설정의 '보여줄 거리'. 서버에 저장 필드가 없어 기기에만 둔다 (백엔드 RegionRequestDto는 이름·좌표만 받음)
// 첫 화면에서 바로 읽어야 해서 동기 API를 쓴다: 웹 localStorage, 앱 SecureStore.getItem
const KEY = 'dasell.radiusKm'
const ALLOWED = [1, 3, 5, 10]

export function getSavedRadius(): number | null {
  try {
    const raw = Platform.OS === 'web' ? globalThis.localStorage?.getItem(KEY) ?? null : SecureStore.getItem(KEY)
    const km = Number(raw)
    return ALLOWED.includes(km) ? km : null
  } catch {
    return null
  }
}

export function saveRadius(km: number): void {
  if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, String(km))
  else SecureStore.setItem(KEY, String(km))
}
