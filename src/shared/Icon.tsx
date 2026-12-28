import Svg, { Circle, Path } from 'react-native-svg'
import { color as palette } from './theme'

// 디자인 v4의 선 아이콘. 원본: 백엔드 레포 docs/design/DaSell Design v4.html의 <symbol>
const S = { fill: 'none', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const ICONS = {
  back: (c: string) => <Path d="M15 5l-7 7 7 7" stroke={c} {...S} />,
  down: (c: string) => <Path d="M7 10l5 5 5-5" stroke={c} {...S} />,
  heart: (c: string) => <Path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" stroke={c} {...S} />,
  pin: (c: string) => (
    <>
      <Path d="M12 21s-6-5.6-6-11a6 6 0 0112 0c0 5.4-6 11-6 11z" stroke={c} {...S} />
      <Circle cx="12" cy="10" r="2.2" stroke={c} {...S} />
    </>
  ),
  live: (c: string) => <Path d="M13 3L5 14h6l-1 7 8-11h-6z" stroke={c} {...S} />,
  all: (c: string) => <Path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z" stroke={c} {...S} />,
  digital: (c: string) => <Path d="M9 3h6a2 2 0 012 2v14a2 2 0 01-2 2H9a2 2 0 01-2-2V5a2 2 0 012-2zM11 18h2" stroke={c} {...S} />,
  appliance: (c: string) => <Path d="M6 4h12v16H6zM6 9h12M9 6.5h1M12 14.5a2 2 0 100-.01" stroke={c} {...S} />,
  furniture: (c: string) => <Path d="M5 12V8a3 3 0 013-3h8a3 3 0 013 3v4M4 12h16v5H4zM6 17v3M18 17v3" stroke={c} {...S} />,
  clothes: (c: string) => <Path d="M9 4l3 2 3-2 5 3-2 4-2-1v10H8V10l-2 1-2-4z" stroke={c} {...S} />,
  book: (c: string) => <Path d="M5 5a2 2 0 012-2h11v16H7a2 2 0 00-2 2zM5 19V5M9 7h5" stroke={c} {...S} />,
  sport: (c: string) => (
    <>
      <Circle cx="12" cy="12" r="8" stroke={c} {...S} />
      <Path d="M4.5 9.5c4 1 11 1 15 0M4.5 14.5c4-1 11-1 15 0" stroke={c} {...S} />
    </>
  ),
  etc: (c: string) => (
    <>
      <Circle cx="6" cy="12" r="1.4" fill={c} />
      <Circle cx="12" cy="12" r="1.4" fill={c} />
      <Circle cx="18" cy="12" r="1.4" fill={c} />
    </>
  ),
  search: (c: string) => (
    <>
      <Circle cx="11" cy="11" r="6.5" stroke={c} {...S} />
      <Path d="M16 16l4 4" stroke={c} {...S} />
    </>
  ),
  close: (c: string) => <Path d="M7 7l10 10M17 7L7 17" stroke={c} {...S} />,
  check: (c: string) => <Path d="M6 12.5l4 4 8-9" stroke={c} {...S} strokeWidth={2.2} />,
} as const

export type IconName = keyof typeof ICONS

export function Icon({ name, size = 24, color = palette.ink }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {ICONS[name](color)}
    </Svg>
  )
}
