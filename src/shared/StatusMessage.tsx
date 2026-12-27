import { toErrorView } from './errorMessage'
import './StatusMessage.css'

export function ErrorMessage({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const view = toErrorView(error)
  return (
    <div className="status-message" role="alert">
      <p className="status-message__title">{view.title}</p>
      {view.detail && <p className="status-message__detail">{view.detail}</p>}
      {view.retryable && onRetry && (
        <button type="button" className="btn btn--line" onClick={onRetry}>
          다시 불러오기
        </button>
      )}
    </div>
  )
}

export function EmptyMessage({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="status-message">
      <p className="status-message__title">{title}</p>
      {detail && <p className="status-message__detail">{detail}</p>}
    </div>
  )
}
