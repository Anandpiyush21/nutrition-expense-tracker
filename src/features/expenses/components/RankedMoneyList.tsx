import type { ReactNode } from 'react'

export interface RankedMoneyListProps<T> {
  items: T[]
  getKey: (item: T) => string
  getLabel: (item: T) => string
  getValue: (item: T) => number
  getSublabel?: (item: T) => ReactNode
  formatValue: (value: number) => string
}

export function RankedMoneyList<T>({ items, getKey, getLabel, getValue, getSublabel, formatValue }: RankedMoneyListProps<T>) {
  const max = Math.max(1, ...items.map(getValue))

  return (
    <ol className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <li key={getKey(item)} className="flex items-center gap-3">
          <span className="w-4 shrink-0 text-xs font-medium text-text-faint">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm text-text">{getLabel(item)}</span>
              <span className="shrink-0 text-xs font-medium text-text">{formatValue(getValue(item))}</span>
            </div>
            {getSublabel && <p className="text-xs text-text-faint">{getSublabel(item)}</p>}
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-hover">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(getValue(item) / max) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
