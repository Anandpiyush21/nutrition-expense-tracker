import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu'
import { Check, ChevronRight, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'

export const DropdownMenu = DropdownPrimitive.Root
export const DropdownMenuTrigger = DropdownPrimitive.Trigger
export const DropdownMenuGroup = DropdownPrimitive.Group
export const DropdownMenuSub = DropdownPrimitive.Sub
export const DropdownMenuRadioGroup = DropdownPrimitive.RadioGroup

export function DropdownMenuContent({ className, sideOffset = 6, ...props }: DropdownPrimitive.DropdownMenuContentProps) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'radix-dialog-content z-50 min-w-[10rem] overflow-hidden rounded-[var(--radius-control)] border border-border bg-surface p-1 shadow-[var(--shadow-raised)]',
          className,
        )}
        {...props}
      />
    </DropdownPrimitive.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }: DropdownPrimitive.DropdownMenuItemProps) {
  return (
    <DropdownPrimitive.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius-control)-4px)] px-2.5 py-2 text-sm text-text outline-none transition-colors',
        'focus:bg-surface-hover data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export function DropdownMenuCheckboxItem({ className, children, checked, ...props }: DropdownPrimitive.DropdownMenuCheckboxItemProps) {
  return (
    <DropdownPrimitive.CheckboxItem
      checked={checked}
      className={cn(
        'relative flex cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius-control)-4px)] py-2 pl-8 pr-2.5 text-sm text-text outline-none transition-colors focus:bg-surface-hover',
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
        <DropdownPrimitive.ItemIndicator>
          <Check className="h-4 w-4 text-accent" />
        </DropdownPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({ className, children, ...props }: DropdownPrimitive.DropdownMenuRadioItemProps) {
  return (
    <DropdownPrimitive.RadioItem
      className={cn(
        'relative flex cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius-control)-4px)] py-2 pl-8 pr-2.5 text-sm text-text outline-none transition-colors focus:bg-surface-hover',
        className,
      )}
      {...props}
    >
      <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
        <DropdownPrimitive.ItemIndicator>
          <Circle className="h-2 w-2 fill-accent text-accent" />
        </DropdownPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownPrimitive.RadioItem>
  )
}

export function DropdownMenuLabel({ className, ...props }: DropdownPrimitive.DropdownMenuLabelProps) {
  return <DropdownPrimitive.Label className={cn('px-2.5 py-1.5 text-xs font-medium text-text-faint', className)} {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: DropdownPrimitive.DropdownMenuSeparatorProps) {
  return <DropdownPrimitive.Separator className={cn('my-1 h-px bg-border-subtle', className)} {...props} />
}

export function DropdownMenuSubTrigger({ className, children, ...props }: DropdownPrimitive.DropdownMenuSubTriggerProps) {
  return (
    <DropdownPrimitive.SubTrigger
      className={cn(
        'flex cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius-control)-4px)] px-2.5 py-2 text-sm text-text outline-none transition-colors focus:bg-surface-hover',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto h-4 w-4 text-text-faint" />
    </DropdownPrimitive.SubTrigger>
  )
}

export function DropdownMenuSubContent({ className, ...props }: DropdownPrimitive.DropdownMenuSubContentProps) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.SubContent
        className={cn(
          'radix-dialog-content z-50 min-w-[10rem] overflow-hidden rounded-[var(--radius-control)] border border-border bg-surface p-1 shadow-[var(--shadow-raised)]',
          className,
        )}
        {...props}
      />
    </DropdownPrimitive.Portal>
  )
}
