import { useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Logo } from '../../shared/Logo'
import { PcTopBar } from '../../shared/PcTopBar'
import { EmptyMessage, ErrorMessage } from '../../shared/StatusMessage'
import { color, CONTENT_MAX, WIDE_MIN } from '../../shared/theme'
import { useListings } from './api'
import { categoryName } from './categories'
import { ListingCard } from './ListingCard'
import { MobileFilters, SideFilters } from './ListingFilters'
import { SearchBar } from './SearchBar'
import type { ListingFilters } from './types'

type Props = {
  filters: ListingFilters
  onChangeFilters: (next: ListingFilters) => void
  onOpen: (id: number) => void
  /** 검색창 디바운스(ms). 기본값은 SearchBar의 SEARCH_DEBOUNCE_MS. 측정 테스트에서만 바꾼다 */
  searchDebounceMs?: number
}

/** 매물 목록. 폰은 2열 + 위쪽 필터(v4 1 홈), 넓은 화면은 4열 + 왼쪽 필터(v4 P1) */
export function ListingListView({ filters, onChangeFilters, onOpen, searchDebounceMs }: Props) {
  const { width } = useWindowDimensions()
  const wide = width >= WIDE_MIN
  const insets = useSafeAreaInsets()
  const query = useListings(filters)
  const items = query.data?.pages.flatMap((p) => p.items) ?? []
  const category = filters.categoryId === null ? null : categoryName(filters.categoryId)
  const [reachedEnd, setReachedEnd] = useState(false)

  // 끝에 닿으면 다음 페이지. 더 없으면 '마지막 매물'. 첫 페이지만으로 끝나면 표시하지 않는다
  const handleEnd = () => {
    if (query.hasNextPage) {
      if (!query.isFetchingNextPage) query.fetchNextPage()
    } else if ((query.data?.pages.length ?? 0) > 1) {
      setReachedEnd(true)
    }
  }

  const heading = (
    <View style={[s.head, wide && { paddingHorizontal: 0, paddingTop: 0, paddingBottom: 16 }]}>
      <Text style={[s.h1, wide && { fontSize: 22 }]} accessibilityRole="header" numberOfLines={1}>
        {filters.q ? `“${filters.q}” 검색 결과 · ${filters.radiusKm}km 안` : `내 동네 ${filters.radiusKm}km 안`}
        {category ? ` · ${category}` : ''}
      </Text>
      <Text style={s.sort}>최신순</Text>
    </View>
  )

  const status = query.isPending ? (
    <View style={s.loading} accessibilityRole="progressbar" accessibilityLabel="불러오는 중">
      <ActivityIndicator color={color.brand} />
    </View>
  ) : query.isError ? (
    <ErrorMessage error={query.error} onRetry={() => query.refetch()} />
  ) : items.length === 0 ? (
    <EmptyMessage title={filters.q ? '검색 결과 없음' : '매물 없음'} />
  ) : null

  const search = (
    <SearchBar
      value={filters.q}
      onChange={(q) => onChangeFilters({ ...filters, q })}
      wide={wide}
      debounceMs={searchDebounceMs}
    />
  )

  const cols = wide ? 4 : 2
  return (
    <View style={[s.screen, { paddingTop: wide ? 0 : insets.top }]}>
      {wide ? (
        <PcTopBar>{search}</PcTopBar>
      ) : (
        <>
          <View style={s.appbar}>
            <Logo height={30} />
          </View>
          {search}
        </>
      )}
      <View style={[s.body, wide && s.bodyWide]}>
        {wide && <SideFilters filters={filters} onChange={onChangeFilters} />}
        <FlatList
          key={cols}
          testID="listing-list"
          style={{ flex: 1 }}
          data={status ? [] : items}
          keyExtractor={(item) => String(item.id)}
          numColumns={cols}
          columnWrapperStyle={{ gap: wide ? 18 : 12, paddingHorizontal: wide ? 0 : 16 }}
          contentContainerStyle={{ gap: wide ? 28 : 20, paddingBottom: 32 + insets.bottom }}
          ListHeaderComponent={
            <>
              {!wide && <MobileFilters filters={filters} onChange={onChangeFilters} />}
              {heading}
              {status}
            </>
          }
          renderItem={({ item }) => (
            <View style={{ flex: 1 / cols }}>
              <ListingCard listing={item} onPress={onOpen} />
            </View>
          )}
          onEndReached={handleEnd}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <ActivityIndicator style={{ marginTop: 8 }} color={color.brand} />
            ) : reachedEnd ? (
              <Text style={s.end}>마지막 매물</Text>
            ) : undefined
          }
        />
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  appbar: { height: 52, justifyContent: 'center', paddingHorizontal: 16 },
  body: { flex: 1 },
  bodyWide: { flexDirection: 'row', gap: 40, width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center', paddingHorizontal: 48, paddingTop: 28 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12 },
  h1: { flexShrink: 1, marginRight: 12, fontSize: 18, fontWeight: '800', color: color.ink, letterSpacing: -0.3 },
  sort: { fontSize: 13, color: color.gray600 },
  loading: { paddingVertical: 64, alignItems: 'center' },
  end: { textAlign: 'center', color: color.gray400, fontSize: 13, marginTop: 8 },
})
