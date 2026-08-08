import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ChartCardProps {
  title: string
  description?: string
  action?: ReactNode
  loading?: boolean
  empty?: boolean
  emptyMessage?: string
  className?: string
  children: ReactNode
}

export function ChartCard({ title, description, action, loading, empty, emptyMessage, className, children }: ChartCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-56 w-full" />
        ) : empty ? (
          <EmptyState icon={BarChart3} title={emptyMessage ?? 'No data yet'} />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
