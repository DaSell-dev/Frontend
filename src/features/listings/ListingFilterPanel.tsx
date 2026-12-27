import { CATEGORIES } from './categories'
import { RADIUS_OPTIONS } from './labels'
import type { ListingFilters } from './types'

interface Props {
  filters: ListingFilters
  onChange: (next: ListingFilters) => void
}

/** 모바일은 가로로 넘기는 칩, PC는 왼쪽 필터(디자인 P1). 마크업은 하나, 모양은 CSS로 바꾼다 */
export function ListingFilterPanel({ filters, onChange }: Props) {
  const set = (patch: Partial<ListingFilters>) => onChange({ ...filters, ...patch })

  return (
    <aside className="filters" aria-label="검색 조건">
      <div className="filters__group" role="group" aria-labelledby="filter-radius">
        <h4 id="filter-radius" className="filters__label">거리</h4>
        <div className="filters__options">
          {RADIUS_OPTIONS.map((km) => (
            <button
              key={km}
              type="button"
              className="chip"
              aria-pressed={filters.radiusKm === km}
              onClick={() => set({ radiusKm: km })}
            >
              {km}km
            </button>
          ))}
        </div>
      </div>

      <div className="filters__group" role="group" aria-labelledby="filter-category">
        <h4 id="filter-category" className="filters__label">카테고리</h4>
        <div className="filters__options">
          <button
            type="button"
            className="chip"
            aria-pressed={filters.categoryId === null}
            onClick={() => set({ categoryId: null })}
          >
            전체
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="chip"
              aria-pressed={filters.categoryId === c.id}
              onClick={() => set({ categoryId: c.id })}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <label className="filters__check">
        <input
          type="checkbox"
          checked={filters.onSaleOnly}
          onChange={(e) => set({ onSaleOnly: e.target.checked })}
        />
        판매 중만
      </label>
    </aside>
  )
}
