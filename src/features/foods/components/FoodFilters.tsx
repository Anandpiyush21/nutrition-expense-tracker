import { Star } from 'lucide-react'
import { SearchBar } from '@/components/ui/SearchBar'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/Select'
import { cn } from '@/lib/utils'
import type { FoodSortKey } from '../services/foodService'

export interface FoodFiltersProps {
  query: string
  onQueryChange: (query: string) => void
  categories: string[]
  category: string | null
  onCategoryChange: (category: string | null) => void
  favoritesOnly: boolean
  onFavoritesOnlyChange: (value: boolean) => void
  sortKey: FoodSortKey
  onSortKeyChange: (key: FoodSortKey) => void
}

const SORT_LABELS: Record<FoodSortKey, string> = {
  recent: 'Recently updated',
  name: 'Name (A–Z)',
  calories: 'Calories (high–low)',
  protein: 'Protein (high–low)',
}

export function FoodFilters({
  query,
  onQueryChange,
  categories,
  category,
  onCategoryChange,
  favoritesOnly,
  onFavoritesOnlyChange,
  sortKey,
  onSortKeyChange,
}: FoodFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <SearchBar value={query} onChange={onQueryChange} />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onFavoritesOnlyChange(!favoritesOnly)}
          aria-pressed={favoritesOnly}
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border transition-colors',
            favoritesOnly ? 'border-warning/40 bg-warning/10 text-warning' : 'border-border text-text-faint hover:bg-surface-hover',
          )}
          aria-label="Show favorites only"
        >
          <Star className={cn('h-4 w-4', favoritesOnly && 'fill-warning')} />
        </button>
        <Select value={sortKey} onValueChange={(v) => onSortKeyChange(v as FoodSortKey)}>
          <SelectTrigger className="min-w-0 flex-1">
            <SelectValue className="truncate" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SORT_LABELS) as FoodSortKey[]).map((key) => (
              <SelectItem key={key} value={key}>
                {SORT_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {categories.length > 0 && (
        <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onCategoryChange(null)}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
              category === null ? 'bg-accent text-accent-fg' : 'bg-surface-hover text-text-muted hover:text-text',
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                category === cat ? 'bg-accent text-accent-fg' : 'bg-surface-hover text-text-muted hover:text-text',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
