import { useEffect, useRef } from 'react'

interface Props {
  loading: boolean
  onReach: () => void
}

/** 목록 끝에 둔다. 끝이 화면에 들어오기 300px 전에 onReach를 부른다 */
export function InfiniteScrollTrigger({ loading, onReach }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const onReachRef = useRef(onReach)
  useEffect(() => {
    onReachRef.current = onReach
  })

  // 불러오기가 끝날 때마다 다시 지켜본다. 새로 붙은 카드가 적어 끝이 아직 보이면 바로 다음을 부른다
  useEffect(() => {
    const el = ref.current
    if (!el || loading) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) onReachRef.current()
      },
      { rootMargin: '300px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loading])

  return (
    <div ref={ref} className="scroll-trigger" aria-hidden={!loading}>
      {loading && <p role="status">불러오는 중</p>}
    </div>
  )
}
