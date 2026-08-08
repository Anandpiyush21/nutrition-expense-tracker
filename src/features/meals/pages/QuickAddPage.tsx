import { useMemo, useState } from 'react'
import { Search as SearchIcon, UtensilsCrossed, Trash2 } from 'lucide-react'
import type { Food, MealType, Quantity } from '@/types/domain'
import { useFoods } from '@/features/foods/hooks/useFoods'
import { filterFoods } from '@/features/foods/services/foodService'
import { useMealLogs, useSaveMealLog, useDeleteMealLog } from '../hooks/useMealLogs'
import { useQuickAddSuggestions } from '../hooks/useQuickAddSuggestions'
import { getRecentQuantity, rememberQuantity } from '../hooks/useRecentQuantity'
import { buildMealLog, inferMealFromTime, todayDateString, nowTimeString } from '../services/mealService'
import { MealTypeTabs } from '../components/MealTypeTabs'
import { FoodTile } from '../components/FoodTile'
import { MealDraftItem } from '../components/MealDraftItem'
import { SearchBar } from '@/components/ui/SearchBar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/providers/ToastProvider'

interface DraftItem {
  food: Food
  quantity: Quantity
}

const RANGE_DAYS = 30

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export function QuickAddPage() {
  const today = todayDateString()
  const [meal, setMeal] = useState<MealType>(() => inferMealFromTime())
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState<DraftItem[]>([])

  const foodsQuery = useFoods()
  const recentLogsQuery = useMealLogs({ from: daysAgo(RANGE_DAYS), to: today })
  const saveMealLog = useSaveMealLog()
  const deleteMealLog = useDeleteMealLog()
  const { toast } = useToast()

  const todaysLoggedForMeal = useMemo(
    () => (recentLogsQuery.data ?? []).filter((l) => l.date === today && l.meal === meal),
    [recentLogsQuery.data, today, meal],
  )

  const suggestions = useQuickAddSuggestions(foodsQuery.data, recentLogsQuery.data, meal)

  const searchResults = useMemo(() => {
    if (!query.trim()) return []
    return filterFoods(foodsQuery.data ?? [], { query }).slice(0, 20)
  }, [foodsQuery.data, query])

  const tiles = query.trim() ? searchResults : suggestions

  const addToDraft = (food: Food) => {
    if (draft.some((d) => d.food.id === food.id)) return
    const remembered = getRecentQuantity(food.id)
    const quantity: Quantity = remembered ?? { ...food.servingSize }
    setDraft((prev) => [...prev, { food, quantity }])
  }

  const removeFromDraft = (foodId: string) => {
    setDraft((prev) => prev.filter((d) => d.food.id !== foodId))
  }

  const updateDraftQuantity = (foodId: string, amount: number) => {
    setDraft((prev) => prev.map((d) => (d.food.id === foodId ? { ...d, quantity: { ...d.quantity, amount } } : d)))
  }

  const logMeal = async () => {
    if (draft.length === 0) return
    const time = nowTimeString()
    await Promise.all(
      draft.map(async ({ food, quantity }) => {
        rememberQuantity(food.id, quantity)
        await saveMealLog.mutateAsync(buildMealLog(food, quantity, meal, today, time))
      }),
    )
    toast({
      title: `${draft.length} item${draft.length === 1 ? '' : 's'} logged`,
      description: `Added to ${meal}.`,
      variant: 'success',
    })
    setDraft([])
    setQuery('')
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-28">
      <div>
        <h1 className="text-xl font-semibold text-text">Add Meal</h1>
        <p className="mt-1 text-sm text-text-muted">Tap foods to add them, adjust quantity, then log.</p>
      </div>

      <MealTypeTabs value={meal} onChange={setMeal} />

      <SearchBar value={query} onChange={setQuery} placeholder="Search all foods…" />

      {foodsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : tiles.length === 0 ? (
        <EmptyState
          icon={query ? SearchIcon : UtensilsCrossed}
          title={query ? 'No foods match your search' : 'No suggestions yet'}
          description={query ? undefined : 'Add foods to your database to see quick suggestions here.'}
        />
      ) : (
        <div>
          {!query && <p className="mb-2 text-xs font-medium text-text-faint">Suggested for {meal}</p>}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {tiles.map((food) => (
              <FoodTile key={food.id} food={food} selected={draft.some((d) => d.food.id === food.id)} onClick={() => addToDraft(food)} />
            ))}
          </div>
        </div>
      )}

      {draft.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-text-faint">This {meal} ({draft.length})</p>
          {draft.map(({ food, quantity }) => (
            <MealDraftItem
              key={food.id}
              food={food}
              quantity={quantity}
              onQuantityChange={(q) => updateDraftQuantity(food.id, q.amount)}
              onRemove={() => removeFromDraft(food.id)}
            />
          ))}
        </div>
      )}

      {todaysLoggedForMeal.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-text-faint">Already logged today</p>
          {todaysLoggedForMeal.map((log) => (
            <Card key={log.id} className="flex items-center justify-between p-3">
              <div>
                <p className="text-sm text-text">{log.foodNameSnapshot}</p>
                <p className="text-xs text-text-muted">
                  {log.quantity.amount}
                  {log.quantity.unit} · {log.nutritionSnapshot.calories} kcal · {log.time}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteMealLog.mutate(log.id)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-danger"
                aria-label={`Delete ${log.foodNameSnapshot} log`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      {draft.length > 0 && (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-bg-elevated/95 p-3 backdrop-blur-sm">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <p className="text-sm text-text-muted">
              {draft.length} item{draft.length === 1 ? '' : 's'} ready
            </p>
            <Button onClick={logMeal} loading={saveMealLog.isPending} size="lg">
              Done — Log {meal}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
