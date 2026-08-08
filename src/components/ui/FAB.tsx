import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface FABProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: typeof Plus
}

export const FAB = forwardRef<HTMLButtonElement, FABProps>(
  ({ className, icon: Icon = Plus, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-40',
        'flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-fg shadow-[var(--shadow-raised)]',
        'transition-transform hover:bg-accent-hover active:scale-95',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        className,
      )}
      {...props}
    >
      <Icon className="h-6 w-6" aria-hidden="true" />
    </button>
  ),
)
FAB.displayName = 'FAB'
