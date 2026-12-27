import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Icon } from '../../shared/Icon'
import { color, radius } from '../../shared/theme'
import { KEYWORD_MAX, normalizeKeyword } from './filterParams'

type Props = {
  keyword: string | null
  /** 검색 버튼(엔터)을 누르거나 지울 때 부른다. 빈 검색어는 null */
  onSubmit: (keyword: string | null) => void
  wide?: boolean
}

/** 검색창 (v4 1 홈, P1). 입력 중에는 찾지 않고 검색 버튼(엔터)을 눌러야 찾는다 */
export function SearchBar({ keyword, onSubmit, wide = false }: Props) {
  const [text, setText] = useState(keyword ?? '')
  // 주소의 검색어가 밖에서 바뀌면(뒤로 가기 등) 입력칸도 맞춘다
  const [synced, setSynced] = useState(keyword)
  if (synced !== keyword) {
    setSynced(keyword)
    setText(keyword ?? '')
  }

  const submit = () => onSubmit(normalizeKeyword(text))
  const clear = () => {
    setText('')
    if (keyword !== null) onSubmit(null)
  }

  return (
    <View style={[s.box, wide && s.boxWide]}>
      <Icon name="search" size={18} color={color.gray400} />
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={submit}
        placeholder="내 동네에서 찾기"
        placeholderTextColor={color.gray400}
        accessibilityLabel="매물 검색"
        returnKeyType="search"
        enterKeyHint="search"
        maxLength={KEYWORD_MAX}
        autoCorrect={false}
        style={s.input}
      />
      {text.length > 0 && (
        <Pressable onPress={clear} accessibilityRole="button" accessibilityLabel="검색어 지우기" hitSlop={10} style={s.clear}>
          <Icon name="close" size={16} color={color.gray600} />
        </Pressable>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  box: {
    height: 46,
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 12,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: color.gray50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  boxWide: { flex: 1, maxWidth: 520, height: 44, marginHorizontal: 0, marginTop: 0, marginBottom: 0 },
  input: { flex: 1, height: '100%', fontSize: 15, color: color.ink },
  clear: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
})
