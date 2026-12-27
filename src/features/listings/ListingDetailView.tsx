import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ApiError } from '../../shared/api/client'
import { formatTimeAgo, formatWon } from '../../shared/format'
import { Icon } from '../../shared/Icon'
import { PcTopBar } from '../../shared/PcTopBar'
import { ErrorMessage } from '../../shared/StatusMessage'
import { color, CONTENT_MAX, font, radius, WIDE_MIN } from '../../shared/theme'
import { useListing } from './api'
import { categoryName } from './categories'
import { STATUS_LABEL } from './labels'
import type { ListingDetail } from './types'

type Props = { id: number; onBack: () => void }

/** 매물 상세. 폰은 큰 사진 + 아래 정보(v4 2 상세), 넓은 화면은 좌우 2단(v4 P2) */
export function ListingDetailView({ id, onBack }: Props) {
  const query = useListing(id)
  const invalid = !Number.isSafeInteger(id) || id <= 0
  const insets = useSafeAreaInsets()

  if (invalid || query.isError) {
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <BackButton onPress={onBack} />
        <ErrorMessage error={invalid ? new ApiError(404, null, '매물 없음') : query.error} onRetry={() => query.refetch()} />
      </View>
    )
  }
  if (!query.data) {
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <BackButton onPress={onBack} />
        <View style={{ paddingVertical: 64 }} accessibilityRole="progressbar" accessibilityLabel="불러오는 중">
          <ActivityIndicator color={color.brand} />
        </View>
      </View>
    )
  }
  return <Detail listing={query.data} onBack={onBack} />
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="목록으로" style={s.back} hitSlop={8}>
      <Icon name="back" color={color.ink} />
    </Pressable>
  )
}

function Detail({ listing, onBack }: { listing: ListingDetail; onBack: () => void }) {
  const { width } = useWindowDimensions()
  const wide = width >= WIDE_MIN
  const insets = useSafeAreaInsets()
  const meta = [categoryName(listing.categoryId), listing.regionName, formatTimeAgo(listing.createdAt)].filter(Boolean).join(' · ')

  const tags = (listing.status !== 'ON_SALE' || listing.saleType === 'AUCTION') && (
    <View style={s.tags}>
      {listing.status !== 'ON_SALE' && (
        <View style={[s.tag, { backgroundColor: color.gray50 }]}>
          <Text style={[s.tagText, { color: color.gray600 }]}>{STATUS_LABEL[listing.status]}</Text>
        </View>
      )}
      {listing.saleType === 'AUCTION' && (
        <View style={[s.tag, { backgroundColor: color.live50 }]}>
          <Text style={[s.tagText, { color: color.liveInk }]}>경매</Text>
        </View>
      )}
    </View>
  )

  const info = (
    <View style={[s.info, wide && { paddingHorizontal: 0, paddingTop: 0 }]}>
      {tags}
      <Text style={[s.title, wide && { fontSize: 26 }]} accessibilityRole="header">
        {listing.title}
      </Text>
      <Text style={s.meta}>{meta}</Text>
      <Text style={[s.price, font.num, wide && { fontSize: 34 }]}>{formatWon(listing.price)}</Text>
      <Text style={s.desc}>{listing.description}</Text>
    </View>
  )

  if (wide) {
    return (
      <ScrollView style={s.screen}>
        <PcTopBar />
        <View style={s.pc}>
        <View style={{ flex: 1 }}>
          <BackButton onPress={onBack} />
          {/* 매물 사진 API가 아직 없어 사진 자리만 둔다 */}
          <View style={[s.photo, { borderRadius: 16, marginTop: 8 }]} />
        </View>
        <View style={{ width: 440, paddingTop: 52 }}>{info}</View>
        </View>
      </ScrollView>
    )
  }
  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: 32 + insets.bottom }}>
      <View style={s.photo}>
        <View style={{ position: 'absolute', top: insets.top, left: 0 }}>
          <BackButton onPress={onBack} />
        </View>
      </View>
      {info}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  photo: { aspectRatio: 1, backgroundColor: color.gray100 },
  info: { paddingHorizontal: 16, paddingTop: 18, gap: 6 },
  tags: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  tag: { height: 24, paddingHorizontal: 9, borderRadius: radius.pill, justifyContent: 'center' },
  tagText: { fontSize: 12, fontWeight: '700' },
  title: { fontSize: 21, fontWeight: '800', color: color.ink, letterSpacing: -0.4, lineHeight: 28 },
  meta: { fontSize: 13, color: color.gray600 },
  price: { fontSize: 24, fontWeight: '800', color: color.ink, marginTop: 8 },
  desc: { fontSize: 16, lineHeight: 26, color: color.ink, marginTop: 12 },
  pc: { flexDirection: 'row', gap: 48, width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center', paddingHorizontal: 48, paddingVertical: 24 },
})
