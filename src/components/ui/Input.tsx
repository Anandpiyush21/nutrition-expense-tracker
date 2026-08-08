import { forwardRef } from 'react'
import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'h-10 w-full rounded-[var(--radius-control)] border border-border bg-bg-elevated px-3 text-sm text-text placeholder:text-text-faint outline-none transition-colors',
        'focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        invalid && 'border-danger focus-visible:ring-danger/40',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded-[var(--radius-control)] border border-border bg-bg-elevated px-3 py-2 text-sm text-text placeholder:text-text-faint outline-none transition-colors',
        'focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-accent',
        'disabled:cursor-not-allowed disabled:opacity-50',
        invalid && 'border-danger focus-visible:ring-danger/40',
        className,
      )}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'
