import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { filtersFromParams, filtersToParams, type FilterParams } from '../features/listings/filterParams'
import { ListingListView } from '../features/listings/ListingListView'

export default function HomeScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<FilterParams>()
  return (
    <>
      <Stack.Screen options={{ title: 'DaSell' }} />
      <ListingListView
        filters={filtersFromParams(params)}
        onChangeFilters={(next) => router.setParams(filtersToParams(next))}
        onOpen={(id) => router.push({ pathname: '/listings/[id]', params: { id: String(id) } })}
      />
    </>
  )
}
