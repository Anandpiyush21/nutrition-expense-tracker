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

/**
 * The single contract every persistence backend implements. Nothing outside
 * `src/storage/` may import a concrete provider directly — features talk to
 * `useStorage()` (see storage/StorageContext.tsx) and get whichever
 * StorageProvider is currently active. Swapping IndexedDB for Google Sheets,
 * or adding a new backend entirely, never touches feature code.
 */
export interface StorageProvider {
  readonly id: 'indexeddb' | 'google-sheets' | 'local-storage' | 'sync'

  // foods
  getFoods(): Promise<Food[]>
  getFood(id: string): Promise<Food | null>
  saveFood(food: Food): Promise<Food>
  deleteFood(id: string): Promise<void>

  // recipes
  getRecipes(): Promise<Recipe[]>
  saveRecipe(recipe: Recipe): Promise<Recipe>
  deleteRecipe(id: string): Promise<void>

  // meal logs — append-only; deleteMealLog sets the tombstone flag rather
  // than physically removing the row (see docs/ARCHITECTURE.md §7)
  getMealLogs(range?: DateRange): Promise<MealLog[]>
  saveMealLog(log: MealLog): Promise<MealLog>
  deleteMealLog(id: string): Promise<void>

  // daily summaries — derived/cached, always rebuildable from meal logs
  getDailySummaries(range?: DateRange): Promise<DailySummary[]>
  saveDailySummary(summary: DailySummary): Promise<void>

  // profile
  getProfile(): Promise<UserProfile | null>
  saveProfile(profile: UserProfile): Promise<UserProfile>

  // goals
  getGoals(): Promise<Goal[]>
  saveGoal(goal: Goal): Promise<Goal>
  deleteGoal(id: string): Promise<void>

  // bulk import/export/reset
  exportData(): Promise<ExportPayload>
  importData(payload: ExportPayload): Promise<void>
  resetAll(): Promise<void>
}

export class StorageError extends Error {
  readonly cause?: unknown

  constructor(message: string, cause?: unknown) {
    super(message)
    this.name = 'StorageError'
    this.cause = cause
  }
}
