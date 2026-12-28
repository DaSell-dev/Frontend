import { Stack, useRouter } from 'expo-router'
import { RegionSetupView } from '../features/region/RegionSetupView'
import { DEFAULT_RADIUS_KM } from '../features/listings/labels'
import { getSavedRadius } from '../shared/radiusPref'

export default function RegionScreen() {
  const router = useRouter()
  return (
    <>
      <Stack.Screen options={{ title: '동네 설정 · DaSell' }} />
      <RegionSetupView
        initialRadiusKm={getSavedRadius() ?? DEFAULT_RADIUS_KM}
        onDone={() => router.replace('/')}
        onBack={router.canGoBack() ? () => router.back() : undefined}
      />
    </>
  )
}
