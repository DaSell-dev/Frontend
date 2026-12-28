import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { filtersFromParams, filtersToParams, type FilterParams } from '../features/listings/filterParams'
import { DEFAULT_RADIUS_KM } from '../features/listings/labels'
import { ListingListView } from '../features/listings/ListingListView'
import { getSavedRadius } from '../shared/radiusPref'

export default function HomeScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<FilterParams>()
  // 동네 설정에서 고른 '보여줄 거리'가 주소에 거리가 없을 때의 기본값
  const defaultRadius = getSavedRadius() ?? DEFAULT_RADIUS_KM
  return (
    <>
      <Stack.Screen options={{ title: 'DaSell' }} />
      <ListingListView
        filters={filtersFromParams(params, defaultRadius)}
        onChangeFilters={(next) => router.setParams(filtersToParams(next, defaultRadius))}
        onOpen={(id) => router.push({ pathname: '/listings/[id]', params: { id: String(id) } })}
        onSetRegion={() => router.push('/region')}
      />
    </>
  )
}
