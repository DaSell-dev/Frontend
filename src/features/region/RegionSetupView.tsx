import { useState } from 'react'
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ApiError } from '../../shared/api/client'
import { Icon } from '../../shared/Icon'
import { withRo } from '../../shared/josa'
import { saveRadius } from '../../shared/radiusPref'
import { color, radius } from '../../shared/theme'
import { RADIUS_OPTIONS } from '../listings/labels'
import { REGION_NAME_MAX, useSaveRegion } from './api'
import { getCurrentPlace, type Place, type PlaceResult } from './location'

type Props = {
  /** 처음 고를 보여줄 거리 (저장된 값, 없으면 3km) */
  initialRadiusKm: number
  /** 저장이 끝난 뒤 (목록 무효화 후) */
  onDone: () => void
  onBack?: () => void
}

type LocState = { kind: 'idle' } | { kind: 'loading' } | Exclude<PlaceResult, { kind: 'ok' }>

/** 동네 설정 (v4 6 동네 설정). 현재 위치 좌표 + 동네 이름을 PUT /users/me/region으로 저장 */
export function RegionSetupView({ initialRadiusKm, onDone, onBack }: Props) {
  const insets = useSafeAreaInsets()
  const [place, setPlace] = useState<Place | null>(null)
  const [loc, setLoc] = useState<LocState>({ kind: 'idle' })
  const [name, setName] = useState('')
  const [km, setKm] = useState(initialRadiusKm)
  const save = useSaveRegion()

  const locate = async () => {
    setLoc({ kind: 'loading' })
    const r = await getCurrentPlace()
    if (r.kind !== 'ok') return setLoc(r)
    setLoc({ kind: 'idle' })
    setPlace(r.place)
    // 직접 쓴 이름은 덮지 않는다
    if (r.place.name && !name.trim()) setName(r.place.name)
  }

  const regionName = name.trim()
  const missing = !place ? '현재 위치 필요' : !regionName ? '동네 이름 필요' : null

  const submit = () => {
    if (!place || !regionName || save.isPending) return
    save.mutate(
      { regionName, lat: place.lat, lng: place.lng },
      {
        onSuccess: () => {
          saveRadius(km)
          onDone()
        },
      },
    )
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      {onBack && (
        <View style={s.top}>
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="뒤로" hitSlop={8} style={s.back}>
            <Icon name="back" />
          </Pressable>
        </View>
      )}
      <ScrollView contentContainerStyle={s.onb} keyboardShouldPersistTaps="handled">
        <Text style={s.h2} accessibilityRole="header">
          어느 동네에서{'\n'}거래할까요?
        </Text>
        <Text style={s.sub}>고른 거리 안의 물건만 보여요</Text>

        <RadiusMap place={place} name={regionName} km={km} />

        <Pressable
          onPress={locate}
          disabled={loc.kind === 'loading'}
          accessibilityRole="button"
          style={[s.soft, loc.kind === 'loading' && { opacity: 0.6 }]}
        >
          {loc.kind === 'loading' ? <ActivityIndicator color={color.brand} /> : <Icon name="pin" size={20} />}
          <Text style={s.softText}>{loc.kind === 'loading' ? '위치 확인 중' : place ? '현재 위치 다시 가져오기' : '현재 위치 가져오기'}</Text>
        </Pressable>
        <LocationStatus loc={loc} place={place} onRetry={locate} />

        <Text style={s.lab}>동네 이름</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="예: 망원동"
          placeholderTextColor={color.gray400}
          accessibilityLabel="동네 이름"
          maxLength={REGION_NAME_MAX}
          autoCorrect={false}
          style={s.input}
        />

        <Text style={s.lab}>보여줄 거리</Text>
        <View style={s.chips}>
          {RADIUS_OPTIONS.map((v) => {
            const on = v === km
            return (
              <Pressable
                key={v}
                onPress={() => setKm(v)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[s.chip, on && s.chipOn]}
              >
                <Text style={[s.chipText, on && s.chipTextOn]}>{v}km</Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>

      <View style={[s.foot, { paddingBottom: 16 + insets.bottom }]}>
        {save.isError ? <SaveError error={save.error} /> : missing && <Text style={s.missing}>{missing}</Text>}
        <Pressable
          onPress={submit}
          disabled={!!missing || save.isPending}
          accessibilityRole="button"
          accessibilityState={{ disabled: !!missing || save.isPending }}
          style={[s.btn, (missing || save.isPending) && s.btnOff]}
        >
          <Text style={[s.btnText, (missing || save.isPending) && s.btnTextOff]}>
            {save.isPending ? '저장 중' : regionName ? `${withRo(regionName)} 시작` : '동네 저장'}
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

function LocationStatus({ loc, place, onRetry }: { loc: LocState; place: Place | null; onRetry: () => void }) {
  if (loc.kind === 'denied') {
    // 앱에서 다시 물을 수 없으면(다시 묻지 않음) 설정 앱으로. 웹은 브라우저 주소창의 사이트 권한에서 바꾼다
    const toSettings = Platform.OS !== 'web' && !loc.canAskAgain
    return (
      <View style={s.status} accessibilityRole="alert">
        <Text style={s.statusTitle}>위치 권한 없음</Text>
        <Text style={s.statusText}>
          {Platform.OS === 'web' ? '브라우저 사이트 설정의 위치 권한 필요' : toSettings ? '설정 앱의 위치 권한 필요' : '위치 권한 허용 필요'}
        </Text>
        <Pressable onPress={toSettings ? () => Linking.openSettings() : onRetry} accessibilityRole="button" style={s.link}>
          <Text style={s.linkText}>{toSettings ? '설정 열기' : '다시 요청'}</Text>
        </Pressable>
      </View>
    )
  }
  if (loc.kind === 'failed') {
    return (
      <View style={s.status} accessibilityRole="alert">
        <Text style={s.statusTitle}>위치 확인 실패</Text>
        <Pressable onPress={onRetry} accessibilityRole="button" style={s.link}>
          <Text style={s.linkText}>다시 가져오기</Text>
        </Pressable>
      </View>
    )
  }
  if (!place) return null
  return (
    <Text style={s.coords}>
      위도 {place.lat.toFixed(5)} · 경도 {place.lng.toFixed(5)}
      {place.accuracyM !== null ? ` · 오차 ${Math.round(place.accuracyM)}m` : ''}
    </Text>
  )
}

function SaveError({ error }: { error: unknown }) {
  const e = error instanceof ApiError ? error : null
  const title = e?.status === 0 ? '서버 연결 실패' : e?.status === 401 ? '로그인 필요' : '저장 실패'
  return (
    <View style={{ marginBottom: 10 }} accessibilityRole="alert">
      <Text style={s.statusTitle}>{title}</Text>
      {e && e.status !== 0 && e.status !== 401 && <Text style={s.statusText}>{e.message}</Text>}
    </View>
  )
}

// 지도 라이브러리 없이 v4 .map처럼 그린 반경 표시. 원 크기는 거리 칩끼리의 비교용이고 실제 축척이 아니다
const RING = { 1: 70, 3: 110, 5: 140, 10: 170 } as Record<number, number>

function RadiusMap({ place, name, km }: { place: Place | null; name: string; km: number }) {
  const d = RING[km] ?? 110
  return (
    <View style={s.map} accessibilityLabel={place ? `${name || '현재 위치'} 반경 ${km}km` : '위치 없음'}>
      {place ? (
        <>
          <View style={[s.ring, { width: d, height: d, borderRadius: d / 2, marginLeft: -d / 2, marginTop: -d / 2 }]} />
          <View style={s.pin} />
          {!!name && (
            <View style={s.lbl}>
              <Text style={s.lblText} numberOfLines={1}>
                {name}
              </Text>
            </View>
          )}
        </>
      ) : (
        <Text style={s.mapEmpty}>위치 없음</Text>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  top: { height: 52, justifyContent: 'center', paddingHorizontal: 8, width: '100%', maxWidth: 520, alignSelf: 'center' },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  onb: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, width: '100%', maxWidth: 520, alignSelf: 'center' },
  h2: { fontSize: 26, fontWeight: '800', lineHeight: 34, letterSpacing: -0.8, color: color.ink },
  sub: { fontSize: 15, color: color.gray600, marginTop: 8 },
  map: { marginTop: 18, marginBottom: 14, height: 190, borderRadius: 16, backgroundColor: color.gray50, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', left: '50%', top: '50%', backgroundColor: color.brand50, borderWidth: 2, borderColor: color.brand, opacity: 0.7 },
  pin: { position: 'absolute', left: '50%', top: '50%', width: 18, height: 18, marginLeft: -9, marginTop: -9, borderRadius: 9, backgroundColor: color.brand, borderWidth: 3, borderColor: color.bg },
  lbl: { position: 'absolute', top: '50%', marginTop: 18, maxWidth: '80%', backgroundColor: color.bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  lblText: { fontSize: 12, fontWeight: '700', color: color.ink },
  mapEmpty: { fontSize: 14, color: color.gray400 },
  soft: { height: 48, borderRadius: radius.btn, backgroundColor: color.gray50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  softText: { fontSize: 15, fontWeight: '700', color: color.ink },
  status: { marginTop: 10, gap: 2 },
  statusTitle: { fontSize: 15, fontWeight: '700', color: color.ink },
  statusText: { fontSize: 14, color: color.gray600 },
  link: { alignSelf: 'flex-start', paddingVertical: 6 },
  linkText: { fontSize: 14, fontWeight: '700', color: color.brand },
  coords: { marginTop: 10, fontSize: 13, color: color.gray600, fontVariant: ['tabular-nums'] },
  lab: { fontSize: 14, fontWeight: '700', color: color.ink, marginTop: 22, marginBottom: 8 },
  input: { height: 54, borderRadius: 12, borderWidth: 1.5, borderColor: color.gray200, paddingHorizontal: 16, fontSize: 16, color: color.ink },
  chips: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: color.gray200, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: color.brand50, borderWidth: 1.5, borderColor: color.brand },
  chipText: { fontSize: 15, fontWeight: '600', color: color.ink, fontVariant: ['tabular-nums'] },
  chipTextOn: { color: color.brand },
  foot: { paddingTop: 12, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: color.gray100, width: '100%', maxWidth: 520, alignSelf: 'center' },
  missing: { fontSize: 13, color: color.gray600, marginBottom: 8, textAlign: 'center' },
  btn: { height: 52, borderRadius: radius.btn, backgroundColor: color.brand, alignItems: 'center', justifyContent: 'center' },
  btnOff: { backgroundColor: color.gray100 },
  btnText: { fontSize: 16, fontWeight: '700', color: color.bg },
  btnTextOff: { color: color.gray400 },
})
