import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Icon } from '../../shared/Icon'
import { color, radius } from '../../shared/theme'
import { normalizeQuery, QUERY_MAX } from './filterParams'

/**
 * 마지막 입력 뒤 이만큼 멈추면 찾는다. 근거는 docs/records/README.md 1번:
 * 글자 간격 80ms·200ms 입력에서 요청이 시작 1번 + 끝 1번으로 줄고, 150ms는 200ms 간격을 못 묶는다
 */
export const SEARCH_DEBOUNCE_MS = 300

type Props = {
  /** 지금 적용된 검색어(주소의 q) */
  value: string | null
  /** 멈춤(디바운스), 검색 버튼(엔터), 지우기 때 부른다. 정리된 검색어, 비면 null */
  onChange: (q: string | null) => void
  wide?: boolean
  /** 0이면 입력마다 바로 부른다 (측정용) */
  debounceMs?: number
}

/** 검색창 (v4 1 홈 .search, P1 .pc-top .search) */
export function SearchBar({ value, onChange, wide = false, debounceMs = SEARCH_DEBOUNCE_MS }: Props) {
  const [text, setText] = useState(value ?? '')
  const [focused, setFocused] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // 마지막으로 알린 검색어. 주소가 이것과 다르게 바뀌면(뒤로 가기 등) 입력칸을 주소에 맞춘다
  const sent = useRef(value)

  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value
      setText(value ?? '')
    }
  }, [value])

  useEffect(() => () => cancel(), [])

  function cancel() {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  function send(next: string) {
    cancel()
    const q = normalizeQuery(next)
    if (q === sent.current) return
    sent.current = q
    onChange(q)
  }

  function handleChange(next: string) {
    setText(next)
    if (debounceMs <= 0) return send(next)
    cancel()
    timer.current = setTimeout(() => send(next), debounceMs)
  }

  function clear() {
    setText('')
    send('')
  }

  return (
    <View style={[s.box, wide && s.boxWide, focused && s.boxFocus]}>
      <Icon name="search" size={18} color={color.gray400} />
      <TextInput
        value={text}
        onChangeText={handleChange}
        onSubmitEditing={() => send(text)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="내 동네에서 찾기"
        placeholderTextColor={color.gray400}
        accessibilityLabel="매물 검색"
        returnKeyType="search"
        enterKeyHint="search"
        maxLength={QUERY_MAX}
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
    borderWidth: 1.5,
    borderColor: color.gray50,
  },
  // 포커스는 칸 테두리로 보여 준다 (v4 .input.focus). 웹 기본 포커스 사각형은 끈다
  boxFocus: { borderColor: color.brand },
  boxWide: { flex: 1, maxWidth: 520, height: 44, marginHorizontal: 0, marginTop: 0, marginBottom: 0 },
  input: { flex: 1, height: '100%', fontSize: 15, color: color.ink, outlineStyle: 'solid', outlineWidth: 0 },
  clear: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
})
