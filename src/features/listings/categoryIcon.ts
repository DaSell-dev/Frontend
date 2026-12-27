import type { IconName } from '../../shared/Icon'

// categories.ts의 id 순서와 같다
const BY_ID: Record<number, IconName> = { 1: 'digital', 2: 'appliance', 3: 'furniture', 4: 'clothes', 5: 'book', 6: 'sport', 7: 'etc' }

export function categoryIcon(id: number | null): IconName {
  return id === null ? 'all' : BY_ID[id] ?? 'etc'
}
