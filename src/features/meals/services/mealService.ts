import type { Food, MealLog, MealType, NutritionFacts, Price, Quantity } from '@/types/domain'

/** Scales a food's per-serving nutrition/price to an arbitrary logged quantity. */
export function scaleNutrition(food: Food, quantity: Quantity): NutritionFacts {
  const factor = quantity.unit === food.servingSize.unit
    ? quantity.amount / food.servingSize.amount
    : quantity.amount / food.servingSize.amount // units are assumed compatible; cross-unit conversion is out of scope for v1

  const scale = (n: number) => Math.round(n * factor * 100) / 100

  return {
    calories: scale(food.nutrition.calories),
    protein: scale(food.nutrition.protein),
    carbs: scale(food.nutrition.carbs),
    fat: scale(food.nutrition.fat),
    fiber: scale(food.nutrition.fiber),
    sugar: scale(food.nutrition.sugar),
    sodium: scale(food.nutrition.sodium),
  }
}

export function scaleCost(food: Food, quantity: Quantity): Price | undefined {
  if (!food.price) return undefined
  const factor = quantity.amount / food.servingSize.amount
  return { amount: Math.round(food.price.amount * factor * 100) / 100, currency: food.price.currency }
}

export function buildMealLog(food: Food, quantity: Quantity, meal: MealType, date: string, time: string): MealLog {
  return {
    id: crypto.randomUUID(),
    date,
    time,
    meal,
    foodId: food.id,
    sourceType: 'food',
    foodNameSnapshot: food.name,
    quantity,
    nutritionSnapshot: scaleNutrition(food, quantity),
    costSnapshot: scaleCost(food, quantity),
    deleted: false,
    createdAt: new Date().toISOString(),
  }
}

/** Common quick-quantity presets shown as tap targets, tailored to the food's own serving unit. */
export function quickQuantityPresets(food: Food): number[] {
  switch (food.servingSize.unit) {
    case 'piece':
      return [1, 2, 3, 5]
    case 'g':
    case 'ml':
      return [50, 100, 200, 250, 500]
    case 'serving':
    default:
      return [0.5, 1, 1.5, 2]
  }
}

export function todayDateString(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function nowTimeString(date = new Date()): string {
  return date.toTimeString().slice(0, 5)
}

/** Infers the most likely current meal from the clock, used to default Quick Add's meal tab. */
export function inferMealFromTime(date = new Date()): MealType {
  const hour = date.getHours()
  if (hour < 11) return 'breakfast'
  if (hour < 15) return 'lunch'
  if (hour < 18) return 'snack'
  if (hour < 21) return 'dinner'
  return 'lateNight'
}
