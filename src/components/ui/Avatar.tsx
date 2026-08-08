import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cn } from '@/lib/utils'

export function Avatar({ className, ...props }: AvatarPrimitive.AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-surface-hover', className)}
      {...props}
    />
  )
}

export function AvatarImage(props: AvatarPrimitive.AvatarImageProps) {
  return <AvatarPrimitive.Image className="aspect-square h-full w-full object-cover" {...props} />
}

export function AvatarFallback({ className, ...props }: AvatarPrimitive.AvatarFallbackProps) {
  return (
    <AvatarPrimitive.Fallback
      className={cn('flex h-full w-full items-center justify-center text-sm font-medium text-text-muted', className)}
      {...props}
    />
  )
}
