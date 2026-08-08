// Remembers the last quantity logged for a given food, so re-logging a
// familiar food defaults to what the user actually eats instead of the
// food's raw serving size. Deliberately simple (localStorage, last-value-wins)
// rather than a full usage-history model — "remember common quantities" per
// the product spec, not "analyze quantity trends".
import type { Quantity } from '@/types/domain'

const STORAGE_KEY = 'nutritrack:recentQuantities'

function readAll(): Record<string, Quantity> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function getRecentQuantity(foodId: string): Quantity | null {
  return readAll()[foodId] ?? null
}

export function rememberQuantity(foodId: string, quantity: Quantity) {
  const all = readAll()
  all[foodId] = quantity
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}
