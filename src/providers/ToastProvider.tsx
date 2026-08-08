import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { ToastProvider as RadixToastProvider, ToastViewport, Toast } from '@/components/ui/Toast'

export interface ToastOptions {
  title?: string
  description?: string
  variant?: 'default' | 'success' | 'danger' | 'info'
  durationMs?: number
}

interface ToastEntry extends ToastOptions {
  id: string
  open: boolean
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function AppToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, open: false } : t)))
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 200)
  }, [])

  const toast = useCallback((options: ToastOptions) => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { ...options, id, open: true }])
    return id
  }, [])

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      <RadixToastProvider swipeDirection="right">
        {children}
        {toasts.map(({ id, open, durationMs, ...rest }) => (
          <Toast
            key={id}
            open={open}
            duration={durationMs ?? 4000}
            onOpenChange={(next) => {
              if (!next) dismiss(id)
            }}
            {...rest}
          />
        ))}
        <ToastViewport />
      </RadixToastProvider>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within AppToastProvider')
  return ctx
}
