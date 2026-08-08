import * as ToastPrimitive from '@radix-ui/react-toast'
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const ToastProvider = ToastPrimitive.Provider

export function ToastViewport({ className, ...props }: ToastPrimitive.ToastViewportProps) {
  return (
    <ToastPrimitive.Viewport
      className={cn(
        'fixed top-0 right-0 z-[100] flex w-full max-w-sm flex-col gap-2 p-4 outline-none sm:top-4 sm:right-4',
        className,
      )}
      {...props}
    />
  )
}

const toastVariants = cva(
  'radix-toast pointer-events-auto relative flex items-start gap-3 rounded-[var(--radius-control)] border p-4 shadow-[var(--shadow-raised)]',
  {
    variants: {
      variant: {
        default: 'border-border bg-surface text-text',
        success: 'border-success/30 bg-surface text-text',
        danger: 'border-danger/30 bg-surface text-text',
        info: 'border-info/30 bg-surface text-text',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const iconMap = {
  default: Info,
  success: CheckCircle2,
  danger: XCircle,
  info: Info,
}

const iconColorMap = {
  default: 'text-text-muted',
  success: 'text-success',
  danger: 'text-danger',
  info: 'text-info',
}

export interface ToastRootProps extends ToastPrimitive.ToastProps, VariantProps<typeof toastVariants> {
  title?: string
  description?: string
}

export function Toast({ className, variant = 'default', title, description, children, ...props }: ToastRootProps) {
  const Icon = iconMap[variant ?? 'default']
  return (
    <ToastPrimitive.Root className={cn(toastVariants({ variant }), className)} {...props}>
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconColorMap[variant ?? 'default'])} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {title && <ToastPrimitive.Title className="text-sm font-medium text-text">{title}</ToastPrimitive.Title>}
        {description && (
          <ToastPrimitive.Description className="mt-0.5 text-sm text-text-muted">
            {description}
          </ToastPrimitive.Description>
        )}
        {children}
      </div>
      <ToastPrimitive.Close className="shrink-0 rounded-full p-1 text-text-faint transition-colors hover:bg-surface-hover hover:text-text">
        <X className="h-4 w-4" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  )
}

export { AlertTriangle }
