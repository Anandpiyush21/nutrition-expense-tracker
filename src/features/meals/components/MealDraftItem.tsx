import { X } from 'lucide-react'
import type { Food, Quantity } from '@/types/domain'
import { QuantityStepper } from './QuantityStepper'
import { quickQuantityPresets, scaleNutrition } from '../services/mealService'

export interface MealDraftItemProps {
  food: Food
  quantity: Quantity
  onQuantityChange: (quantity: Quantity) => void
  onRemove: () => void
}

const STEP_BY_UNIT: Record<string, number> = { g: 10, ml: 10, piece: 1, serving: 0.5 }

export function MealDraftItem({ food, quantity, onQuantityChange, onRemove }: MealDraftItemProps) {
  const nutrition = scaleNutrition(food, quantity)

  return (
    <div className="flex items-start justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-3.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text">{food.name}</p>
        <p className="mt-0.5 text-xs text-text-muted">
          {nutrition.calories} kcal · P {nutrition.protein}g · C {nutrition.carbs}g · F {nutrition.fat}g
        </p>
        <div className="mt-2">
          <QuantityStepper
            amount={quantity.amount}
            unit={quantity.unit}
            step={STEP_BY_UNIT[quantity.unit] ?? 1}
            presets={quickQuantityPresets(food)}
            onChange={(amount) => onQuantityChange({ ...quantity, amount })}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-danger"
        aria-label={`Remove ${food.name}`}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
