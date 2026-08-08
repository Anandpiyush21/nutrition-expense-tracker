import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '@/lib/utils'

export const TooltipProvider = TooltipPrimitive.Provider
export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export function TooltipContent({ className, sideOffset = 6, ...props }: TooltipPrimitive.TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'radix-dialog-content z-50 rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 text-xs text-text shadow-[var(--shadow-soft)]',
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  )
}
