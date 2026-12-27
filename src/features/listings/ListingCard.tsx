import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Icon } from '../../shared/Icon'
import { formatTimeAgo, formatWon } from '../../shared/format'
import { color, font, radius } from '../../shared/theme'
import { STATUS_LABEL } from './labels'
import type { ListingSummary } from './types'

type Props = { listing: ListingSummary; onPress: (id: number) => void; now?: Date }

export function ListingCard({ listing, onPress, now }: Props) {
  const { id, title, price, saleType, status, regionName, createdAt } = listing
  return (
    <Pressable
      onPress={() => onPress(id)}
      accessibilityRole="link"
      accessibilityLabel={`${title}, ${formatWon(price)}`}
      style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}
    >
      {/* 매물 사진 API가 아직 없어 사진 자리만 둔다 */}
      <View style={s.pic}>
        {status !== 'ON_SALE' && (
          <View style={s.state}>
            <Text style={s.stateText}>{STATUS_LABEL[status]}</Text>
          </View>
        )}
      </View>
      <View style={s.titleRow}>
        <Text style={s.title} numberOfLines={1}>
          {title}
        </Text>
        {/* 찜 API가 생기면 버튼으로 바꾼다 */}
        <Icon name="heart" size={18} color={color.gray400} />
      </View>
      <Text style={[s.price, font.num]}>{formatWon(price)}</Text>
      <Text style={s.meta} numberOfLines={1}>
        {regionName} · {formatTimeAgo(createdAt, now)}
      </Text>
      {saleType === 'AUCTION' && (
        <View style={s.badgeLive}>
          <Text style={s.badgeLiveText}>경매</Text>
        </View>
      )}
    </Pressable>
  )
}

const s = StyleSheet.create({
  card: { flex: 1 },
  pic: { aspectRatio: 1, borderRadius: radius.photo, backgroundColor: color.gray100, overflow: 'hidden' },
  state: { position: 'absolute', left: 8, top: 8, height: 24, paddingHorizontal: 8, borderRadius: 6, backgroundColor: 'rgba(20,21,26,0.72)', justifyContent: 'center' },
  stateText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 9 },
  title: { flex: 1, fontSize: 14, fontWeight: '500', color: color.ink },
  price: { fontSize: 16, fontWeight: '800', color: color.ink, marginTop: 3 },
  meta: { fontSize: 12, color: color.gray600, marginTop: 3 },
  badgeLive: { alignSelf: 'flex-start', height: 22, paddingHorizontal: 7, borderRadius: 6, backgroundColor: color.live50, justifyContent: 'center', marginTop: 6 },
  badgeLiveText: { fontSize: 11.5, fontWeight: '700', color: color.liveInk },
})
