import { Link } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Logo } from './Logo'
import { color, CONTENT_MAX } from './theme'

/** 넓은 화면 위쪽 막대 (v4 P1·P2). 로고를 누르면 목록. children은 로고 오른쪽(검색창 자리, v4 .pc-top) */
export function PcTopBar({ children }: { children?: ReactNode }) {
  return (
    <View style={s.bar}>
      <View style={s.in}>
        <Link href="/" accessibilityLabel="DaSell 홈">
          <Logo height={34} />
        </Link>
        {children}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  bar: { height: 72, borderBottomWidth: 1, borderBottomColor: color.gray100, alignItems: 'center' },
  in: { flex: 1, width: '100%', maxWidth: CONTENT_MAX, paddingHorizontal: 48, flexDirection: 'row', alignItems: 'center', gap: 24 },
})
