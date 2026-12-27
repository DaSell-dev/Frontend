// 디자인 v4 토큰. 원본: 백엔드 레포 docs/design/DaSell Design v4.html (:root)
export const color = {
  bg: '#FFFFFF',
  gray50: '#F5F6F8',
  gray100: '#EEF0F3',
  gray200: '#E3E6EB',
  gray400: '#A3A9B4',
  gray600: '#6B7280',
  ink: '#14151A',
  brand: '#4B26C8',
  brand50: '#F0ECFD',
  live: '#E5262B',
  live50: '#FDECEC',
  liveInk: '#C81E23',
  dot: '#FF632E',
} as const

export const radius = { photo: 10, card: 14, btn: 12, pill: 999 } as const

/** 이 너비부터 PC 레이아웃(v4 P1·P2) */
export const WIDE_MIN = 1024
export const CONTENT_MAX = 1280

export const font = {
  // 숫자는 폭을 고정해서 가격이 줄마다 흔들리지 않게
  num: { fontVariant: ['tabular-nums' as const] },
}
