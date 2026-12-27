import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Icon } from '../../shared/Icon'
import { color, radius } from '../../shared/theme'
import { CATEGORIES } from './categories'
import { categoryIcon } from './categoryIcon'
import { RADIUS_OPTIONS } from './labels'
import type { ListingFilters } from './types'

type Props = { filters: ListingFilters; onChange: (next: ListingFilters) => void }

const ALL = [{ id: null, name: '전체' }, ...CATEGORIES] as const

/** 폰: 카테고리 아이콘 타일 + 거리·판매 중 칩 (v4 1 홈) */
export function MobileFilters({ filters, onChange }: Props) {
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.cats}>
        {ALL.map((c) => {
          const on = filters.categoryId === c.id
          return (
            <Pressable
              key={c.name}
              onPress={() => onChange({ ...filters, categoryId: c.id })}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={s.cat}
            >
              <View style={[s.catIcon, on && s.catIconOn]}>
                <Icon name={categoryIcon(c.id)} color={on ? color.brand : color.ink} />
              </View>
              <Text style={[s.catText, on && s.catTextOn]} numberOfLines={1}>
                {c.name}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {RADIUS_OPTIONS.map((km) => (
          <Chip key={km} label={`${km}km`} on={filters.radiusKm === km} onPress={() => onChange({ ...filters, radiusKm: km })} />
        ))}
        <View style={s.sep} />
        <Chip label="판매 중만" on={filters.onSaleOnly} onPress={() => onChange({ ...filters, onSaleOnly: !filters.onSaleOnly })} />
      </ScrollView>
    </View>
  )
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
    </Pressable>
  )
}

/** PC: 왼쪽 필터 (v4 P1) */
export function SideFilters({ filters, onChange }: Props) {
  return (
    <View style={s.side}>
      <Text style={s.sideH}>거리</Text>
      {RADIUS_OPTIONS.map((km) => (
        <SideItem key={km} label={`${km}km`} on={filters.radiusKm === km} onPress={() => onChange({ ...filters, radiusKm: km })} />
      ))}
      <Text style={[s.sideH, { marginTop: 24 }]}>카테고리</Text>
      {ALL.map((c) => (
        <SideItem key={c.name} label={c.name} on={filters.categoryId === c.id} onPress={() => onChange({ ...filters, categoryId: c.id })} />
      ))}
      <Pressable
        onPress={() => onChange({ ...filters, onSaleOnly: !filters.onSaleOnly })}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: filters.onSaleOnly }}
        style={s.check}
      >
        <View style={[s.box, filters.onSaleOnly && s.boxOn]}>{filters.onSaleOnly && <Icon name="check" size={14} color="#fff" />}</View>
        <Text style={s.sideText}>판매 중만</Text>
      </Pressable>
    </View>
  )
}

function SideItem({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[s.sideItem, on && s.sideItemOn]}>
      <Text style={[s.sideText, on && { fontWeight: '700' }]}>{label}</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  cats: { gap: 12, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16 },
  cat: { width: 64, alignItems: 'center', gap: 6 },
  catIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: color.gray50, alignItems: 'center', justifyContent: 'center' },
  catIconOn: { backgroundColor: color.brand50, borderWidth: 1.5, borderColor: color.brand },
  catText: { fontSize: 11.5, color: color.ink, fontWeight: '500' },
  catTextOn: { color: color.brand, fontWeight: '700' },
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 14, alignItems: 'center' },
  chip: { height: 34, paddingHorizontal: 13, borderRadius: radius.pill, borderWidth: 1, borderColor: color.gray200, justifyContent: 'center' },
  chipOn: { backgroundColor: color.ink, borderColor: color.ink },
  chipText: { fontSize: 14, fontWeight: '500', color: color.ink },
  chipTextOn: { color: '#fff' },
  sep: { width: 1, height: 18, backgroundColor: color.gray200, marginHorizontal: 2 },
  side: { width: 220 },
  sideH: { fontSize: 13, color: color.gray600, fontWeight: '700', marginBottom: 8 },
  sideItem: { paddingVertical: 7, paddingHorizontal: 10, borderRadius: 8 },
  sideItemOn: { backgroundColor: color.gray50 },
  sideText: { fontSize: 15, color: color.ink },
  check: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, paddingVertical: 7 },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: color.gray200, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: color.brand, borderColor: color.brand },
})
