import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

// jsdom에는 IntersectionObserver가 없다. 지켜보는 요소를 모아 두고 테스트에서 scrollToEnd()로 보이게 한다
type Observed = { callback: IntersectionObserverCallback; el: Element; observer: IntersectionObserver }
const observed = new Set<Observed>()

class FakeIntersectionObserver {
  private readonly callback: IntersectionObserverCallback
  private entries: Observed[] = []
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
  }
  observe(el: Element) {
    const item = { callback: this.callback, el, observer: this as unknown as IntersectionObserver }
    this.entries.push(item)
    observed.add(item)
  }
  disconnect() {
    for (const item of this.entries) observed.delete(item)
    this.entries = []
  }
  unobserve() {}
  takeRecords() {
    return []
  }
}
globalThis.IntersectionObserver = FakeIntersectionObserver as unknown as typeof IntersectionObserver

/** 지켜보는 요소가 모두 화면에 들어온 것처럼 알린다 */
export function scrollToEnd() {
  for (const { callback, el, observer } of [...observed]) {
    callback([{ isIntersecting: true, target: el } as IntersectionObserverEntry], observer)
  }
}
