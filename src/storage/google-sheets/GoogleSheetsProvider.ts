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

const REQUEST_TIMEOUT_MS = 15_000

export interface GoogleSheetsConfig {
  /** The deployed Apps Script Web App URL (see google-apps-script/README.md). */
  webAppUrl: string
  /** Shared secret sent as `?token=` and validated by the Apps Script — see Step 13 backend. */
  apiToken?: string
}

/**
 * Talks to the Google Apps Script Web App described in
 * `google-apps-script/` (Step 13). The Web App exposes a single endpoint
 * with a `?action=` query param for GET reads and a `{ action }` JSON body
 * for POST writes — Apps Script Web Apps only ever get one URL, so every
 * operation is routed through it rather than REST-style paths.
 *
 * This class is written against that contract today so the UI layer and the
 * backend can be built independently; wiring it up as the active
 * StorageProvider only makes sense once the Apps Script is deployed.
 */
export class GoogleSheetsProvider implements StorageProvider {
  readonly id = 'google-sheets' as const
  private readonly config: GoogleSheetsConfig

  constructor(config: GoogleSheetsConfig) {
    this.config = config
  }

  private async request<T>(action: string, options: { method?: 'GET' | 'POST'; body?: unknown } = {}): Promise<T> {
    const { method = 'GET', body } = options
    const url = new URL(this.config.webAppUrl)
    if (method === 'GET') url.searchParams.set('action', action)
    if (this.config.apiToken) url.searchParams.set('token', this.config.apiToken)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
      const res = await fetch(url.toString(), {
        method,
        headers: method === 'POST' ? { 'Content-Type': 'text/plain;charset=utf-8' } : undefined,
        // Apps Script doesn't reliably honor application/json content-type on
        // preflight-free requests, so writes send JSON as text/plain (its own
        // recommended workaround) with { action, ...body } in the payload.
        body: method === 'POST' ? JSON.stringify({ action, ...(body as object) }) : undefined,
        signal: controller.signal,
      })
      if (!res.ok) {
        throw new StorageError(`Google Sheets request failed (${res.status}): ${action}`)
      }
      const json = await res.json()
      if (json?.error) {
        throw new StorageError(`Google Sheets error for ${action}: ${json.error}`)
      }
      return json.data as T
    } catch (cause) {
      if (cause instanceof StorageError) throw cause
      throw new StorageError(`Google Sheets request failed: ${action}`, cause)
    } finally {
      clearTimeout(timeout)
    }
  }

  async getFoods(): Promise<Food[]> {
    return this.request<Food[]>('getFoods')
  }

  async getFood(id: string): Promise<Food | null> {
    const foods = await this.getFoods()
    return foods.find((f) => f.id === id) ?? null
  }

  async saveFood(food: Food): Promise<Food> {
    return this.request<Food>('saveFood', { method: 'POST', body: { food } })
  }

  async deleteFood(id: string): Promise<void> {
    await this.request('deleteFood', { method: 'POST', body: { id } })
  }

  async getRecipes(): Promise<Recipe[]> {
    return this.request<Recipe[]>('getRecipes')
  }

  async saveRecipe(recipe: Recipe): Promise<Recipe> {
    return this.request<Recipe>('saveRecipe', { method: 'POST', body: { recipe } })
  }

  async deleteRecipe(id: string): Promise<void> {
    await this.request('deleteRecipe', { method: 'POST', body: { id } })
  }

  async getMealLogs(range?: DateRange): Promise<MealLog[]> {
    const logs = await this.request<MealLog[]>('getMealLogs')
    if (!range) return logs.filter((l) => !l.deleted)
    return logs.filter((l) => !l.deleted && l.date >= range.from && l.date <= range.to)
  }

  async saveMealLog(log: MealLog): Promise<MealLog> {
    // Append-only per docs/ARCHITECTURE.md §7: the backend always inserts a
    // new row, never mutates an existing one in place.
    return this.request<MealLog>('saveMealLog', { method: 'POST', body: { log } })
  }

  async deleteMealLog(id: string): Promise<void> {
    // Sets a tombstone flag server-side; never removes the row.
    await this.request('deleteMealLog', { method: 'POST', body: { id } })
  }

  async getDailySummaries(range?: DateRange): Promise<DailySummary[]> {
    const summaries = await this.request<DailySummary[]>('getDailySummaries')
    if (!range) return summaries
    return summaries.filter((s) => s.date >= range.from && s.date <= range.to)
  }

  async saveDailySummary(summary: DailySummary): Promise<void> {
    await this.request('saveDailySummary', { method: 'POST', body: { summary } })
  }

  async getProfile(): Promise<UserProfile | null> {
    return this.request<UserProfile | null>('getProfile')
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    return this.request<UserProfile>('saveProfile', { method: 'POST', body: { profile } })
  }

  async getGoals(): Promise<Goal[]> {
    return this.request<Goal[]>('getGoals')
  }

  async saveGoal(goal: Goal): Promise<Goal> {
    return this.request<Goal>('saveGoal', { method: 'POST', body: { goal } })
  }

  async deleteGoal(id: string): Promise<void> {
    await this.request('deleteGoal', { method: 'POST', body: { id } })
  }

  async exportData(): Promise<ExportPayload> {
    return this.request<ExportPayload>('exportData')
  }

  async importData(payload: ExportPayload): Promise<void> {
    await this.request('importData', { method: 'POST', body: { payload } })
  }

  async resetAll(): Promise<void> {
    await this.request('resetAll', { method: 'POST' })
  }
}
