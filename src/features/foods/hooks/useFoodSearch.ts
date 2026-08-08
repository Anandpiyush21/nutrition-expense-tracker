import { useMemo, useState } from 'react'
import type { Food } from '@/types/domain'
import { filterFoods, getFoodCategories, sortFoods, type FoodSortKey } from '../services/foodService'

export function useFoodSearch(foods: Food[] | undefined) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [sortKey, setSortKey] = useState<FoodSortKey>('recent')

  const categories = useMemo(() => getFoodCategories(foods ?? []), [foods])

  const results = useMemo(() => {
    const filtered = filterFoods(foods ?? [], { query, category: category ?? undefined, favoritesOnly })
    return sortFoods(filtered, sortKey)
  }, [foods, query, category, favoritesOnly, sortKey])

  return {
    query,
    setQuery,
    category,
    setCategory,
    favoritesOnly,
    setFavoritesOnly,
    sortKey,
    setSortKey,
    categories,
    results,
  }
}
