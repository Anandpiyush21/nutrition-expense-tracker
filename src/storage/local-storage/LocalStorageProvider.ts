import type { StorageProvider } from '@/storage/StorageProvider'
import { StorageError } from '@/storage/StorageProvider'
import type {
  DailySummary,
  DateRange,
  ExportPayload,
  Food,
  Goal,
  MealLog,
  Recipe,
  UserProfile,
} from '@/types/domain'

const KEYS = {
  foods: 'nutritrack:foods',
  recipes: 'nutritrack:recipes',
  mealLogs: 'nutritrack:mealLogs',
  dailySummaries: 'nutritrack:dailySummaries',
  goals: 'nutritrack:goals',
  profile: 'nutritrack:profile',
} as const

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch (cause) {
    throw new StorageError(`Failed to read ${key} from localStorage`, cause)
  }
}

function write<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (cause) {
    throw new StorageError(`Failed to write ${key} to localStorage`, cause)
  }
}

function inRange(date: string, range?: DateRange) {
  if (!range) return true
  return date >= range.from && date <= range.to
}

/**
 * Full StorageProvider backed by localStorage. Suitable for small
 * datasets, quick demos, and tests — IndexedDbProvider is the default for
 * real usage since localStorage is synchronous and has a much smaller
 * practical size ceiling (see docs/ARCHITECTURE.md §3).
 */
export class LocalStorageProvider implements StorageProvider {
  readonly id = 'local-storage' as const

  async getFoods(): Promise<Food[]> {
    return read(KEYS.foods, [])
  }

  async getFood(id: string): Promise<Food | null> {
    return (await this.getFoods()).find((f) => f.id === id) ?? null
  }

  async saveFood(food: Food): Promise<Food> {
    const foods = await this.getFoods()
    const idx = foods.findIndex((f) => f.id === food.id)
    if (idx >= 0) foods[idx] = food
    else foods.push(food)
    write(KEYS.foods, foods)
    return food
  }

  async deleteFood(id: string): Promise<void> {
    write(KEYS.foods, (await this.getFoods()).filter((f) => f.id !== id))
  }

  async getRecipes(): Promise<Recipe[]> {
    return read(KEYS.recipes, [])
  }

  async saveRecipe(recipe: Recipe): Promise<Recipe> {
    const recipes = await this.getRecipes()
    const idx = recipes.findIndex((r) => r.id === recipe.id)
    if (idx >= 0) recipes[idx] = recipe
    else recipes.push(recipe)
    write(KEYS.recipes, recipes)
    return recipe
  }

  async deleteRecipe(id: string): Promise<void> {
    write(KEYS.recipes, (await this.getRecipes()).filter((r) => r.id !== id))
  }

  async getMealLogs(range?: DateRange): Promise<MealLog[]> {
    const logs = read<MealLog[]>(KEYS.mealLogs, [])
    return logs.filter((log) => !log.deleted && inRange(log.date, range))
  }

  async saveMealLog(log: MealLog): Promise<MealLog> {
    const logs = read<MealLog[]>(KEYS.mealLogs, [])
    const idx = logs.findIndex((l) => l.id === log.id)
    if (idx >= 0) logs[idx] = log
    else logs.push(log)
    write(KEYS.mealLogs, logs)
    return log
  }

  async deleteMealLog(id: string): Promise<void> {
    const logs = read<MealLog[]>(KEYS.mealLogs, [])
    const idx = logs.findIndex((l) => l.id === id)
    if (idx === -1) return
    logs[idx] = { ...logs[idx], deleted: true }
    write(KEYS.mealLogs, logs)
  }

  async getDailySummaries(range?: DateRange): Promise<DailySummary[]> {
    const summaries = read<DailySummary[]>(KEYS.dailySummaries, [])
    return summaries.filter((s) => inRange(s.date, range))
  }

  async saveDailySummary(summary: DailySummary): Promise<void> {
    const summaries = read<DailySummary[]>(KEYS.dailySummaries, [])
    const idx = summaries.findIndex((s) => s.date === summary.date)
    if (idx >= 0) summaries[idx] = summary
    else summaries.push(summary)
    write(KEYS.dailySummaries, summaries)
  }

  async getProfile(): Promise<UserProfile | null> {
    return read<UserProfile | null>(KEYS.profile, null)
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    write(KEYS.profile, profile)
    return profile
  }

  async getGoals(): Promise<Goal[]> {
    return read(KEYS.goals, [])
  }

  async saveGoal(goal: Goal): Promise<Goal> {
    const goals = await this.getGoals()
    const idx = goals.findIndex((g) => g.id === goal.id)
    if (idx >= 0) goals[idx] = goal
    else goals.push(goal)
    write(KEYS.goals, goals)
    return goal
  }

  async deleteGoal(id: string): Promise<void> {
    write(KEYS.goals, (await this.getGoals()).filter((g) => g.id !== id))
  }

  async exportData(): Promise<ExportPayload> {
    const [foods, recipes, mealLogs, dailySummaries, goals, profile] = await Promise.all([
      this.getFoods(),
      this.getRecipes(),
      read<MealLog[]>(KEYS.mealLogs, []),
      this.getDailySummaries(),
      this.getGoals(),
      this.getProfile(),
    ])
    return { exportedAt: new Date().toISOString(), version: 1, profile, foods, recipes, mealLogs, dailySummaries, goals }
  }

  async importData(payload: ExportPayload): Promise<void> {
    write(KEYS.foods, payload.foods)
    write(KEYS.recipes, payload.recipes)
    write(KEYS.mealLogs, payload.mealLogs)
    write(KEYS.dailySummaries, payload.dailySummaries)
    write(KEYS.goals, payload.goals)
    if (payload.profile) write(KEYS.profile, payload.profile)
  }

  async resetAll(): Promise<void> {
    Object.values(KEYS).forEach((key) => localStorage.removeItem(key))
  }
}
