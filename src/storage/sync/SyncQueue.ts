// A tiny durable queue of pending writes to replay against a remote
// StorageProvider once one is configured and the app is online. Persisted to
// localStorage (not IndexedDB) so it stays simple to inspect/clear and never
// competes with the IndexedDB write path it's queuing on behalf of.

export interface QueuedMutation {
  id: string
  op: 'saveFood' | 'deleteFood' | 'saveRecipe' | 'deleteRecipe' | 'saveMealLog' | 'deleteMealLog' | 'saveDailySummary' | 'saveProfile' | 'saveGoal' | 'deleteGoal'
  payload: unknown
  queuedAt: string
}

const STORAGE_KEY = 'nutritrack:syncQueue'

export class SyncQueue {
  private read(): QueuedMutation[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as QueuedMutation[]) : []
    } catch {
      return []
    }
  }

  private write(queue: QueuedMutation[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue))
  }

  enqueue(op: QueuedMutation['op'], payload: unknown) {
    const queue = this.read()
    queue.push({ id: crypto.randomUUID(), op, payload, queuedAt: new Date().toISOString() })
    this.write(queue)
  }

  peekAll(): QueuedMutation[] {
    return this.read()
  }

  dequeue(id: string) {
    this.write(this.read().filter((m) => m.id !== id))
  }

  clear() {
    this.write([])
  }

  get size() {
    return this.read().length
  }
}
