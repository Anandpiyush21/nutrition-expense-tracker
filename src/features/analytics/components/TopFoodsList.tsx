import type { FoodRank } from '../services/analyticsService'

export function TopFoodsList({ foods }: { foods: FoodRank[] }) {
  const max = Math.max(1, ...foods.map((f) => f.count))

  return (
    <ol className="flex flex-col gap-2.5">
      {foods.map((food, i) => (
        <li key={food.name} className="flex items-center gap-3">
          <span className="w-4 shrink-0 text-xs font-medium text-text-faint">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm text-text">{food.name}</span>
              <span className="shrink-0 text-xs text-text-muted">{food.count}×</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-hover">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(food.count / max) * 100}%` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
