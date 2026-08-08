import type { StorageProvider } from '@/storage/StorageProvider'
import { StorageError } from '@/storage/StorageProvider'
import { getDb } from './db'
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

const PROFILE_KEY = 'me'

function inRange(date: string, range?: DateRange) {
  if (!range) return true
  return date >= range.from && date <= range.to
}

async function withStorageError<T>(op: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (cause) {
    throw new StorageError(`IndexedDB operation failed: ${op}`, cause)
  }
}

export class IndexedDbProvider implements StorageProvider {
  readonly id = 'indexeddb' as const

  async getFoods(): Promise<Food[]> {
    return withStorageError('getFoods', async () => (await getDb()).getAll('foods'))
  }

  async getFood(id: string): Promise<Food | null> {
    return withStorageError('getFood', async () => (await (await getDb()).get('foods', id)) ?? null)
  }

  async saveFood(food: Food): Promise<Food> {
    return withStorageError('saveFood', async () => {
      const db = await getDb()
      await db.put('foods', food)
      return food
    })
  }

  async deleteFood(id: string): Promise<void> {
    return withStorageError('deleteFood', async () => {
      const db = await getDb()
      await db.delete('foods', id)
    })
  }

  async getRecipes(): Promise<Recipe[]> {
    return withStorageError('getRecipes', async () => (await getDb()).getAll('recipes'))
  }

  async saveRecipe(recipe: Recipe): Promise<Recipe> {
    return withStorageError('saveRecipe', async () => {
      const db = await getDb()
      await db.put('recipes', recipe)
      return recipe
    })
  }

  async deleteRecipe(id: string): Promise<void> {
    return withStorageError('deleteRecipe', async () => {
      const db = await getDb()
      await db.delete('recipes', id)
    })
  }

  async getMealLogs(range?: DateRange): Promise<MealLog[]> {
    return withStorageError('getMealLogs', async () => {
      const all = await (await getDb()).getAllFromIndex('mealLogs', 'date')
      return all.filter((log) => !log.deleted && inRange(log.date, range))
    })
  }

  async saveMealLog(log: MealLog): Promise<MealLog> {
    return withStorageError('saveMealLog', async () => {
      const db = await getDb()
      await db.put('mealLogs', log)
      return log
    })
  }

  async deleteMealLog(id: string): Promise<void> {
    return withStorageError('deleteMealLog', async () => {
      const db = await getDb()
      const existing = await db.get('mealLogs', id)
      if (!existing) return
      await db.put('mealLogs', { ...existing, deleted: true })
    })
  }

  async getDailySummaries(range?: DateRange): Promise<DailySummary[]> {
    return withStorageError('getDailySummaries', async () => {
      const all = await (await getDb()).getAll('dailySummaries')
      return all.filter((s) => inRange(s.date, range))
    })
  }

  async saveDailySummary(summary: DailySummary): Promise<void> {
    return withStorageError('saveDailySummary', async () => {
      const db = await getDb()
      await db.put('dailySummaries', summary)
    })
  }

  async getProfile(): Promise<UserProfile | null> {
    return withStorageError('getProfile', async () => (await (await getDb()).get('profile', PROFILE_KEY)) ?? null)
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    return withStorageError('saveProfile', async () => {
      const db = await getDb()
      const withKey = { ...profile, id: PROFILE_KEY }
      await db.put('profile', withKey)
      return withKey
    })
  }

  async getGoals(): Promise<Goal[]> {
    return withStorageError('getGoals', async () => (await getDb()).getAll('goals'))
  }

  async saveGoal(goal: Goal): Promise<Goal> {
    return withStorageError('saveGoal', async () => {
      const db = await getDb()
      await db.put('goals', goal)
      return goal
    })
  }

  async deleteGoal(id: string): Promise<void> {
    return withStorageError('deleteGoal', async () => {
      const db = await getDb()
      await db.delete('goals', id)
    })
  }

  async exportData(): Promise<ExportPayload> {
    return withStorageError('exportData', async () => {
      const db = await getDb()
      const [foods, recipes, mealLogs, dailySummaries, goals, profile] = await Promise.all([
        db.getAll('foods'),
        db.getAll('recipes'),
        db.getAll('mealLogs'),
        db.getAll('dailySummaries'),
        db.getAll('goals'),
        db.get('profile', PROFILE_KEY),
      ])
      return {
        exportedAt: new Date().toISOString(),
        version: 1,
        profile: profile ?? null,
        foods,
        recipes,
        mealLogs,
        dailySummaries,
        goals,
      }
    })
  }

  async importData(payload: ExportPayload): Promise<void> {
    return withStorageError('importData', async () => {
      const db = await getDb()
      const tx = db.transaction(
        ['foods', 'recipes', 'mealLogs', 'dailySummaries', 'goals', 'profile'],
        'readwrite',
      )
      await Promise.all([
        ...payload.foods.map((f) => tx.objectStore('foods').put(f)),
        ...payload.recipes.map((r) => tx.objectStore('recipes').put(r)),
        ...payload.mealLogs.map((l) => tx.objectStore('mealLogs').put(l)),
        ...payload.dailySummaries.map((s) => tx.objectStore('dailySummaries').put(s)),
        ...payload.goals.map((g) => tx.objectStore('goals').put(g)),
        payload.profile ? tx.objectStore('profile').put({ ...payload.profile, id: PROFILE_KEY }) : Promise.resolve(),
      ])
      await tx.done
    })
  }

  async resetAll(): Promise<void> {
    return withStorageError('resetAll', async () => {
      const db = await getDb()
      const tx = db.transaction(
        ['foods', 'recipes', 'mealLogs', 'dailySummaries', 'goals', 'profile'],
        'readwrite',
      )
      await Promise.all([
        tx.objectStore('foods').clear(),
        tx.objectStore('recipes').clear(),
        tx.objectStore('mealLogs').clear(),
        tx.objectStore('dailySummaries').clear(),
        tx.objectStore('goals').clear(),
        tx.objectStore('profile').clear(),
      ])
      await tx.done
    })
  }
}
