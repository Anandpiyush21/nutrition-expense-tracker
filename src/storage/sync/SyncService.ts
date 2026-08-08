import type { StorageProvider } from '@/storage/StorageProvider'
import { IndexedDbProvider } from '@/storage/indexeddb/IndexedDbProvider'
import { GoogleSheetsProvider } from '@/storage/google-sheets/GoogleSheetsProvider'
import { SyncQueue, type QueuedMutation } from './SyncQueue'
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
 * Wraps IndexedDbProvider (always the local source of truth — every read
 * and every write goes through it first, so the UI never blocks on the
 * network) with an optional GoogleSheetsProvider sync target. Writes queue
 * in SyncQueue and flush opportunistically; a failed or offline flush just
 * leaves the mutation queued for the next attempt.
 *
 * From the UI's perspective this is exactly one StorageProvider — same
 * interface as IndexedDbProvider or GoogleSheetsProvider alone.
 */
export class SyncService implements StorageProvider {
  readonly id = 'sync' as const

  private readonly local = new IndexedDbProvider()
  private readonly queue = new SyncQueue()
  private remote: GoogleSheetsProvider | null = null
  private flushing = false

  constructor(remote?: GoogleSheetsProvider) {
    this.remote = remote ?? null
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => void this.flush())
    }
  }

  setRemote(remote: GoogleSheetsProvider | null) {
    this.remote = remote
    if (remote) void this.flush()
  }

  get pendingCount() {
    return this.queue.size
  }

  async flush(): Promise<void> {
    if (!this.remote || this.flushing || !navigator.onLine) return
    this.flushing = true
    try {
      for (const mutation of this.queue.peekAll()) {
        try {
          await this.applyRemote(mutation)
          this.queue.dequeue(mutation.id)
        } catch {
          // Leave it queued — stop this pass so ordering is preserved and
          // retry on the next flush (next 'online' event or manual sync).
          break
        }
      }
    } finally {
      this.flushing = false
    }
  }

  private async applyRemote(mutation: QueuedMutation) {
    if (!this.remote) return
    const p = mutation.payload as never
    switch (mutation.op) {
      case 'saveFood': return void (await this.remote.saveFood(p))
      case 'deleteFood': return void (await this.remote.deleteFood(p as unknown as string))
      case 'saveRecipe': return void (await this.remote.saveRecipe(p))
      case 'deleteRecipe': return void (await this.remote.deleteRecipe(p as unknown as string))
      case 'saveMealLog': return void (await this.remote.saveMealLog(p))
      case 'deleteMealLog': return void (await this.remote.deleteMealLog(p as unknown as string))
      case 'saveDailySummary': return void (await this.remote.saveDailySummary(p))
      case 'saveProfile': return void (await this.remote.saveProfile(p))
      case 'saveGoal': return void (await this.remote.saveGoal(p))
      case 'deleteGoal': return void (await this.remote.deleteGoal(p as unknown as string))
    }
  }

  private queueAndFlush(op: QueuedMutation['op'], payload: unknown) {
    if (!this.remote) return
    this.queue.enqueue(op, payload)
    void this.flush()
  }

  // Reads always come from the local cache.
  getFoods(): Promise<Food[]> { return this.local.getFoods() }
  getFood(id: string): Promise<Food | null> { return this.local.getFood(id) }
  getRecipes(): Promise<Recipe[]> { return this.local.getRecipes() }
  getMealLogs(range?: DateRange): Promise<MealLog[]> { return this.local.getMealLogs(range) }
  getDailySummaries(range?: DateRange): Promise<DailySummary[]> { return this.local.getDailySummaries(range) }
  getProfile(): Promise<UserProfile | null> { return this.local.getProfile() }
  getGoals(): Promise<Goal[]> { return this.local.getGoals() }
  exportData(): Promise<ExportPayload> { return this.local.exportData() }

  // Writes: local first (optimistic), then queue+flush against remote.
  async saveFood(food: Food): Promise<Food> {
    const saved = await this.local.saveFood(food)
    this.queueAndFlush('saveFood', saved)
    return saved
  }

  async deleteFood(id: string): Promise<void> {
    await this.local.deleteFood(id)
    this.queueAndFlush('deleteFood', id)
  }

  async saveRecipe(recipe: Recipe): Promise<Recipe> {
    const saved = await this.local.saveRecipe(recipe)
    this.queueAndFlush('saveRecipe', saved)
    return saved
  }

  async deleteRecipe(id: string): Promise<void> {
    await this.local.deleteRecipe(id)
    this.queueAndFlush('deleteRecipe', id)
  }

  async saveMealLog(log: MealLog): Promise<MealLog> {
    const saved = await this.local.saveMealLog(log)
    this.queueAndFlush('saveMealLog', saved)
    return saved
  }

  async deleteMealLog(id: string): Promise<void> {
    await this.local.deleteMealLog(id)
    this.queueAndFlush('deleteMealLog', id)
  }

  async saveDailySummary(summary: DailySummary): Promise<void> {
    await this.local.saveDailySummary(summary)
    this.queueAndFlush('saveDailySummary', summary)
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    const saved = await this.local.saveProfile(profile)
    this.queueAndFlush('saveProfile', saved)
    return saved
  }

  async saveGoal(goal: Goal): Promise<Goal> {
    const saved = await this.local.saveGoal(goal)
    this.queueAndFlush('saveGoal', saved)
    return saved
  }

  async deleteGoal(id: string): Promise<void> {
    await this.local.deleteGoal(id)
    this.queueAndFlush('deleteGoal', id)
  }

  async importData(payload: ExportPayload): Promise<void> {
    await this.local.importData(payload)
  }

  async resetAll(): Promise<void> {
    await this.local.resetAll()
    this.queue.clear()
  }
}
