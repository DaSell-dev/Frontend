import { useEffect } from 'react'
import './Toast.css'

const TOAST_MS = 2000

/** 화면 아래에 잠깐 떴다가 사라지는 알림. message가 null이면 안 보인다 */
export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onDone, TOAST_MS)
    return () => clearTimeout(timer)
  }, [message, onDone])

  return (
    <div className="toast-area" role="status" aria-live="polite">
      {message && <p className="toast">{message}</p>}
    </div>
  )
}
