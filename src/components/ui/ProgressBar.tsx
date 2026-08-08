import { cn } from '@/lib/utils'

export interface ProgressBarProps {
  value: number // 0-100+ (values over 100 are clamped for the bar but shown via `overText`)
  className?: string
  colorVar?: string // css var name, e.g. '--color-accent'
  trackClassName?: string
}

export function ProgressBar({ value, className, colorVar = '--color-accent', trackClassName }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-hover', trackClassName)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', className)}
        style={{ width: `${clamped}%`, background: `var(${colorVar})` }}
      />
    </div>
  )
}

export interface ProgressRingProps {
  value: number // 0-100+
  size?: number
  strokeWidth?: number
  colorVar?: string
  label?: string
  sublabel?: string
}

export function ProgressRing({
  value,
  size = 96,
  strokeWidth = 8,
  colorVar = '--color-accent',
  label,
  sublabel,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-surface-hover)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`var(${colorVar})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      {(label || sublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label && <span className="text-lg font-semibold text-text">{label}</span>}
          {sublabel && <span className="text-[10px] text-text-faint">{sublabel}</span>}
        </div>
      )}
    </div>
  )
}
