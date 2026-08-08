// Core domain types, shared across every feature and every StorageProvider
// implementation. Keep this file storage-agnostic: no IndexedDB, no Sheets,
// no fetch — just the shapes that flow through the app.

export type Id = string

export type Units = 'metric' | 'imperial'
export type ThemePreference = 'dark' | 'light' | 'system'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type Gender = 'male' | 'female' | 'other' | 'unspecified'

export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'lateNight' | string

export type QuantityUnit = 'g' | 'ml' | 'piece' | 'serving'

export interface Quantity {
  amount: number
  unit: QuantityUnit
}

export interface NutritionFacts {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  sugar: number
  sodium: number
}

export const EMPTY_NUTRITION: NutritionFacts = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
  sugar: 0,
  sodium: 0,
}

export interface Price {
  amount: number
  currency: string
}

export interface Food {
  id: Id
  name: string
  category: string
  brand?: string
  tags: string[]
  favorite: boolean
  servingSize: Quantity
  nutrition: NutritionFacts // per servingSize
  price?: Price // per servingSize
  notes?: string
  imageUrl?: string
  barcode?: string
  mealSuggestions: MealType[]
  archived: boolean
  createdAt: string
  updatedAt: string
}

export interface RecipeIngredient {
  foodId: Id
  quantity: Quantity
}

export interface Recipe {
  id: Id
  name: string
  servings: number
  ingredients: RecipeIngredient[]
  notes?: string
  imageUrl?: string
  tags: string[]
  favorite: boolean
  archived: boolean
  createdAt: string
  updatedAt: string
}

export interface MealLog {
  id: Id
  date: string // YYYY-MM-DD
  time: string // HH:mm
  meal: MealType
  foodId: Id | null // null when the source food/recipe was later deleted
  sourceType: 'food' | 'recipe'
  foodNameSnapshot: string
  quantity: Quantity
  nutritionSnapshot: NutritionFacts // frozen at log time — never recomputed from Food
  costSnapshot?: Price
  notes?: string
  photoUrl?: string
  mood?: string
  deleted: boolean // tombstone, never physically removed from remote log sheets
  createdAt: string
}

export interface DailySummary {
  date: string // YYYY-MM-DD
  totals: NutritionFacts & { cost: number }
  mealCount: number
  updatedAt: string
}

export type GoalType =
  | 'calories'
  | 'protein'
  | 'carbs'
  | 'fat'
  | 'fiber'
  | 'water'
  | 'budget'
  | 'weight'
  | string

export type GoalPeriod = 'daily' | 'weekly' | 'monthly'

export interface Goal {
  id: Id
  type: GoalType
  label: string
  target: number
  unit: string
  period: GoalPeriod
  startDate: string
  active: boolean
}

export interface MealTimes {
  breakfast: string
  lunch: string
  snack: string
  dinner: string
  lateNight: string
  [custom: string]: string
}

export interface UserProfile {
  id: Id
  name: string
  units: Units
  heightCm?: number
  weightKg?: number
  targetWeightKg?: number
  age?: number
  gender: Gender
  activityLevel: ActivityLevel
  theme: ThemePreference
  goals: {
    calories: number
    protein: number
    carbs: number
    fat: number
    fiber: number
    water: number
    budgetMonthly: number
  }
  mealTimes: MealTimes
  currency: string
  createdAt: string
  onboardedAt: string | null
}

export interface DateRange {
  from: string // YYYY-MM-DD, inclusive
  to: string // YYYY-MM-DD, inclusive
}

/** Used before onboarding completes / when no profile exists yet, so the dashboard and goal progress always have something sensible to render against. */
export const DEFAULT_GOALS: UserProfile['goals'] = {
  calories: 2200,
  protein: 130,
  carbs: 250,
  fat: 70,
  fiber: 30,
  water: 2500,
  budgetMonthly: 6000, // INR — override in Goals to match your own budget/currency
}

export const DEFAULT_MEAL_TIMES: MealTimes = {
  breakfast: '08:00',
  lunch: '13:00',
  snack: '17:00',
  dinner: '20:00',
  lateNight: '22:30',
}

export interface ExportPayload {
  exportedAt: string
  version: 1
  profile: UserProfile | null
  foods: Food[]
  recipes: Recipe[]
  mealLogs: MealLog[]
  dailySummaries: DailySummary[]
  goals: Goal[]
}
