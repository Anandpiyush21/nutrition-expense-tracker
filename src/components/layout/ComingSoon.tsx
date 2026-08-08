import type { LucideIcon } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

export interface ComingSoonProps {
  icon: LucideIcon
  title: string
  description: string
  step: string
}

export function ComingSoon({ icon, title, description, step }: ComingSoonProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24 pt-10">
      <EmptyState icon={icon} title={title} description={`${description} (${step}.)`} />
    </div>
  )
}
