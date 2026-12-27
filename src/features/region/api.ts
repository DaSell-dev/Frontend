import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiSend } from '../../shared/api/client'

/** 백엔드 RegionRequestDto: regionName 공백 불가·100자 이하, lat -90~90, lng -180~180 */
export interface RegionRequest {
  regionName: string
  lat: number
  lng: number
}

export const REGION_NAME_MAX = 100

export function putRegion(body: RegionRequest) {
  return apiSend<RegionRequest>('PUT', '/users/me/region', body)
}

/** 동네가 바뀌면 목록의 기준점도 바뀌므로 매물 목록 캐시를 모두 무효화한다 */
export function useSaveRegion() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: putRegion,
    onSuccess: () => client.invalidateQueries({ queryKey: ['listings'] }),
  })
}
