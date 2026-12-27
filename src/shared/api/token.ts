import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

// 앱은 OS 보안 저장소, 웹은 localStorage. 로그인 화면이 생기기 전에는 개발용 토큰(.env.local)을 쓴다
const KEY = 'dasell.accessToken'
const DEV_TOKEN = process.env.EXPO_PUBLIC_DEV_ACCESS_TOKEN || null

export async function getAccessToken(): Promise<string | null> {
  const saved = Platform.OS === 'web' ? globalThis.localStorage?.getItem(KEY) ?? null : await SecureStore.getItemAsync(KEY)
  return saved ?? DEV_TOKEN
}

export async function setAccessToken(token: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (token) globalThis.localStorage?.setItem(KEY, token)
    else globalThis.localStorage?.removeItem(KEY)
    return
  }
  if (token) await SecureStore.setItemAsync(KEY, token)
  else await SecureStore.deleteItemAsync(KEY)
}
