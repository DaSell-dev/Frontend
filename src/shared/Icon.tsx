// 디자인 v4의 선 아이콘. 원본: 백엔드 레포 docs/design/DaSell Design v4.html의 <symbol>
const PATHS = {
  back: <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
}

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="icon">
      {PATHS[name]}
    </svg>
  )
}
