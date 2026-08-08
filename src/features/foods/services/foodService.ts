import type { Food } from '@/types/domain'
import type { FoodFormValues } from '../types/schema'

export function formValuesToFood(values: FoodFormValues, existing?: Food): Food {
  const now = new Date().toISOString()
  const tags = values.tags
    ? values.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : []

  return {
    id: existing?.id ?? crypto.randomUUID(),
    name: values.name.trim(),
    category: values.category.trim(),
    brand: values.brand?.trim() || undefined,
    tags,
    favorite: values.favorite,
    servingSize: { amount: values.servingAmount, unit: values.servingUnit },
    nutrition: {
      calories: values.calories,
      protein: values.protein,
      carbs: values.carbs,
      fat: values.fat,
      fiber: values.fiber,
      sugar: values.sugar,
      sodium: values.sodium,
    },
    price: values.priceAmount
      ? { amount: values.priceAmount, currency: values.currency?.trim() || 'INR' }
      : undefined,
    notes: values.notes?.trim() || undefined,
    imageUrl: existing?.imageUrl,
    barcode: existing?.barcode,
    mealSuggestions: values.mealSuggestions,
    archived: existing?.archived ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export function foodToFormValues(food: Food): FoodFormValues {
  return {
    name: food.name,
    category: food.category,
    brand: food.brand ?? '',
    servingAmount: food.servingSize.amount,
    servingUnit: food.servingSize.unit,
    calories: food.nutrition.calories,
    protein: food.nutrition.protein,
    carbs: food.nutrition.carbs,
    fat: food.nutrition.fat,
    fiber: food.nutrition.fiber,
    sugar: food.nutrition.sugar,
    sodium: food.nutrition.sodium,
    priceAmount: food.price?.amount,
    currency: food.price?.currency ?? '',
    notes: food.notes ?? '',
    tags: food.tags.join(', '),
    mealSuggestions: food.mealSuggestions as FoodFormValues['mealSuggestions'],
    favorite: food.favorite,
  }
}

export function duplicateFood(food: Food): Food {
  const now = new Date().toISOString()
  return {
    ...food,
    id: crypto.randomUUID(),
    name: `${food.name} (copy)`,
    createdAt: now,
    updatedAt: now,
  }
}

export type FoodSortKey = 'name' | 'recent' | 'calories' | 'protein'

export function sortFoods(foods: Food[], sortKey: FoodSortKey): Food[] {
  const sorted = [...foods]
  switch (sortKey) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'recent':
      return sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    case 'calories':
      return sorted.sort((a, b) => b.nutrition.calories - a.nutrition.calories)
    case 'protein':
      return sorted.sort((a, b) => b.nutrition.protein - a.nutrition.protein)
    default:
      return sorted
  }
}

export function filterFoods(
  foods: Food[],
  opts: { query?: string; category?: string; favoritesOnly?: boolean; includeArchived?: boolean },
): Food[] {
  const query = opts.query?.trim().toLowerCase()
  return foods.filter((food) => {
    if (!opts.includeArchived && food.archived) return false
    if (opts.favoritesOnly && !food.favorite) return false
    if (opts.category && food.category !== opts.category) return false
    if (query) {
      const haystack = `${food.name} ${food.brand ?? ''} ${food.tags.join(' ')}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
}

export function getFoodCategories(foods: Food[]): string[] {
  return Array.from(new Set(foods.map((f) => f.category))).sort((a, b) => a.localeCompare(b))
}
