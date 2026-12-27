import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { ListingDetailView } from '../../features/listings/ListingDetailView'

export default function ListingDetailScreen() {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  return (
    <>
      <Stack.Screen options={{ title: '매물 · DaSell' }} />
      <ListingDetailView id={Number(id)} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </>
  )
}
