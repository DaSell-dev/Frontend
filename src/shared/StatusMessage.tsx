import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { toErrorView } from './errorMessage'
import { color, radius } from './theme'

/** children: 오류에 맞는 추가 버튼 (예: 동네 설정 필요 → 동네 설정) */
export function ErrorMessage({ error, onRetry, children }: { error: unknown; onRetry?: () => void; children?: ReactNode }) {
  const view = toErrorView(error)
  return (
    <View style={s.box} accessibilityRole="alert">
      <Text style={s.title}>{view.title}</Text>
      {view.detail && <Text style={s.detail}>{view.detail}</Text>}
      {view.retryable && onRetry && (
        <Pressable style={s.btn} onPress={onRetry} accessibilityRole="button">
          <Text style={s.btnText}>다시 불러오기</Text>
        </Pressable>
      )}
      {children}
    </View>
  )
}

export function EmptyMessage({ title }: { title: string }) {
  return (
    <View style={s.box}>
      <Text style={s.title}>{title}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  box: { alignItems: 'center', paddingVertical: 64, paddingHorizontal: 16, gap: 8 },
  title: { fontSize: 17, fontWeight: '700', color: color.ink },
  detail: { fontSize: 15, color: color.gray600, textAlign: 'center' },
  btn: { marginTop: 8, height: 44, paddingHorizontal: 18, borderRadius: radius.btn, backgroundColor: color.gray50, justifyContent: 'center' },
  btnText: { fontSize: 15, fontWeight: '700', color: color.ink },
})
