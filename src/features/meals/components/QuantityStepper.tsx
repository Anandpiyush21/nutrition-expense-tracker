import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface QuantityStepperProps {
  amount: number
  unit: string
  step: number
  presets?: number[]
  onChange: (amount: number) => void
  min?: number
}

export function QuantityStepper({ amount, unit, step, presets, onChange, min = 0 }: QuantityStepperProps) {
  const clamp = (v: number) => Math.max(min, Math.round(v * 100) / 100)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(clamp(amount - step))}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:bg-surface-hover disabled:opacity-40"
          disabled={amount - step < min}
          aria-label="Decrease quantity"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <input
          type="number"
          value={amount}
          onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
          className="h-8 w-16 rounded-[var(--radius-control)] border border-border bg-bg-elevated text-center text-sm tabular-nums text-text outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          aria-label={`Quantity in ${unit}`}
        />
        <span className="text-xs text-text-faint">{unit}</span>
        <button
          type="button"
          onClick={() => onChange(clamp(amount + step))}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:bg-surface-hover"
          aria-label="Increase quantity"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      {presets && presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                amount === preset ? 'bg-accent text-accent-fg' : 'bg-surface-hover text-text-muted hover:text-text',
              )}
            >
              {preset}
              {unit}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
