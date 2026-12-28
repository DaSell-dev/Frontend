/**
 * 측정: 검색창 디바운스 전후 GET /listings 요청 수 (docs/records/README.md 1번)
 * 같은 입력 시나리오를 Jest 가짜 타이머로 흘리고, 목 fetch에 실제로 나간 요청을 센다.
 * 표를 파일로 남기려면: RECORD_OUT=docs/records/raw/파일.txt npx jest searchDebounce
 */
import { act, fireEvent, screen } from '@testing-library/react-native'
import { useState } from 'react'
import { mockApi, ok, renderWithQuery, type Called } from '../../test/render'
import { ListingListView } from './ListingListView'
import { SEARCH_DEBOUNCE_MS } from './SearchBar'
import type { ListingFilters } from './types'

// @types/node가 없어 fs는 타입을 직접 적는다
const { writeFileSync } = jest.requireActual('fs') as { writeFileSync: (path: string, data: string) => void }

jest.mock('../../shared/api/token', () => ({ getAccessToken: async () => null }))

const START: ListingFilters = { radiusKm: 3, categoryId: null, onSaleOnly: false, q: null }

/** '레오폴드 키보드'를 글자(음절) 단위로 친 입력칸 값의 흐름 */
const SYLLABLES = [...'레오폴드 키보드'].map((_, i, all) => all.slice(0, i + 1).join(''))
/** 같은 말을 자모 조합 단위로 친 흐름 (웹 IME는 조합 중에도 입력 이벤트가 난다) */
const JAMO = [
  'ㄹ', '레', '레ㅇ', '레오', '레오ㅍ', '레오포', '레오폴', '레오폴ㄷ', '레오폴드',
  '레오폴드 ', '레오폴드 ㅋ', '레오폴드 키', '레오폴드 키ㅂ', '레오폴드 키보', '레오폴드 키보ㄷ', '레오폴드 키보드',
]

type Step = { text: string; waitMs: number }
type Scenario = { name: string; steps: Step[] }

const steady = (texts: string[], gap: number): Step[] => texts.map((text) => ({ text, waitMs: gap }))

const SCENARIOS: Scenario[] = [
  { name: '음절 8개, 간격 80ms', steps: steady(SYLLABLES, 80) },
  { name: '음절 8개, 간격 200ms', steps: steady(SYLLABLES, 200) },
  { name: '자모 16번, 간격 80ms', steps: steady(JAMO, 80) },
  {
    name: '음절 8개, 80ms, 레오폴드 뒤 600ms 멈춤',
    steps: SYLLABLES.map((text) => ({ text, waitMs: text === '레오폴드' ? 600 : 80 })),
  },
]
const DELAYS = [0, 150, SEARCH_DEBOUNCE_MS, 500]

function Harness({ debounceMs }: { debounceMs: number }) {
  const [filters, setFilters] = useState(START)
  return <ListingListView filters={filters} onChangeFilters={setFilters} onOpen={() => {}} onSetRegion={() => {}} searchDebounceMs={debounceMs} />
}

type Result = { requests: number; qs: (string | undefined)[]; lastInputToRequestMs: number | null }

// act 안에서 생긴 렌더는 act가 끝날 때 한꺼번에 반영된다. 10ms씩 끊어 흘려야 요청 시각이 10ms 단위로 맞는다
const SLICE_MS = 10
async function tick(ms: number) {
  for (let left = ms; left > 0; left -= SLICE_MS) {
    await act(async () => { await jest.advanceTimersByTimeAsync(Math.min(SLICE_MS, left)) })
  }
}

async function measure(scenario: Scenario, debounceMs: number): Promise<Result> {
  jest.useFakeTimers()
  const t0 = Date.now()
  const at: number[] = []
  const calls: Called[] = mockApi(() => {
    at.push(Date.now() - t0)
    return ok({ items: [], nextCursor: null })
  })
  const view = await renderWithQuery(<Harness debounceMs={debounceMs} />)
  await tick(50)
  const initial = calls.length // 첫 목록(검색어 없음). 입력과 상관없어 뺀다

  const input = screen.getByLabelText('매물 검색')
  let lastInput = 0
  for (const step of scenario.steps) {
    lastInput = Date.now() - t0
    await fireEvent.changeText(input, step.text)
    await tick(step.waitMs)
  }
  await tick(1000)

  const searchCalls = calls.slice(initial)
  const lastAt = at.length > initial ? at[at.length - 1] : null
  await view.unmount()
  jest.restoreAllMocks()
  jest.useRealTimers()
  return {
    requests: searchCalls.length,
    qs: searchCalls.map((c) => c.query.q),
    lastInputToRequestMs: lastAt === null ? null : lastAt - lastInput,
  }
}

describe('검색 디바운스 측정', () => {
  it('같은 입력에서 디바운스 전후 요청 수', async () => {
    const rows: string[] = []
    const table: Record<string, Record<number, Result>> = {}
    for (const sc of SCENARIOS) {
      table[sc.name] = {}
      for (const d of DELAYS) {
        const r = await measure(sc, d)
        table[sc.name][d] = r
        rows.push(`${sc.name} | ${d === 0 ? '없음' : `${d}ms`} | ${r.requests} | ${r.lastInputToRequestMs ?? '-'} | ${r.qs.join(' / ')}`)
      }
    }

    // 모든 시나리오에서 마지막 요청은 최종 검색어
    for (const sc of SCENARIOS) for (const d of DELAYS) expect(table[sc.name][d].qs.at(-1)).toBe('레오폴드 키보드')
    // 기준 시나리오: 디바운스 없음 7번 → 300ms 1번
    expect(table['음절 8개, 간격 80ms'][0].requests).toBe(7)
    expect(table['음절 8개, 간격 80ms'][SEARCH_DEBOUNCE_MS].requests).toBe(1)
    expect(table['음절 8개, 간격 200ms'][SEARCH_DEBOUNCE_MS].requests).toBe(1)
    expect(table['음절 8개, 간격 80ms'][SEARCH_DEBOUNCE_MS].lastInputToRequestMs).toBe(SEARCH_DEBOUNCE_MS)

    const out = [
      `searchDebounce.measure.test.tsx (Jest 가짜 타이머, 목 fetch). 기본 디바운스 ${SEARCH_DEBOUNCE_MS}ms`,
      '요청 수 = 입력 시작 뒤 GET /listings 호출 수 (첫 목록 1번 제외). 지연 = 마지막 입력에서 마지막 요청까지(가짜 시계, 10ms 단위)',
      '시나리오 | 디바운스 | 요청 수 | 지연(ms) | 보낸 q',
      ...rows,
      '',
    ].join('\n')
    if (process.env.RECORD_OUT) writeFileSync(process.env.RECORD_OUT, out)
    else console.log(out)
  }, 60_000)
})
