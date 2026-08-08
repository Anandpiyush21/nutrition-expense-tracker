import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { DailySummary, Food, Goal, MealLog, Recipe, UserProfile } from '@/types/domain'

const DB_NAME = 'nutritrack'
const DB_VERSION = 1

interface NutriTrackDB extends DBSchema {
  foods: { key: string; value: Food; indexes: { archived: number } }
  recipes: { key: string; value: Recipe; indexes: { archived: number } }
  mealLogs: { key: string; value: MealLog; indexes: { date: string } }
  dailySummaries: { key: string; value: DailySummary } // keyed by date
  goals: { key: string; value: Goal }
  profile: { key: string; value: UserProfile } // single row, key 'me'
}

let dbPromise: Promise<IDBPDatabase<NutriTrackDB>> | null = null

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<NutriTrackDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const foods = db.createObjectStore('foods', { keyPath: 'id' })
        foods.createIndex('archived', 'archived')

        const recipes = db.createObjectStore('recipes', { keyPath: 'id' })
        recipes.createIndex('archived', 'archived')

        const mealLogs = db.createObjectStore('mealLogs', { keyPath: 'id' })
        mealLogs.createIndex('date', 'date')

        db.createObjectStore('dailySummaries', { keyPath: 'date' })
        db.createObjectStore('goals', { keyPath: 'id' })
        db.createObjectStore('profile', { keyPath: 'id' })
      },
    })
  }
  return dbPromise
}

/** Test/dev helper — not used by the app at runtime. */
export async function _resetDbForTests() {
  const db = await getDb()
  db.close()
  dbPromise = null
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}
