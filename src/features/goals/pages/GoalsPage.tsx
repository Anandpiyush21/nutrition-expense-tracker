import { useState } from 'react'
import { Plus, Target } from 'lucide-react'
import { useGoalsPageData } from '../hooks/useGoalsPageData'
import { CoreGoalsForm } from '../components/CoreGoalsForm'
import { CustomGoalSheet } from '../components/CustomGoalSheet'
import { GoalCard } from '../components/GoalCard'
import { useSaveProfile } from '@/features/profile/hooks/useProfile'
import { withUpdatedGoals } from '@/features/profile/services/profileService'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/providers/ToastProvider'
import type { CoreGoalsFormValues } from '../types/schema'

export function GoalsPage() {
  const { isLoading, profile, coreGoals, customGoals } = useGoalsPageData()
  const saveProfile = useSaveProfile()
  const { toast } = useToast()
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleSaveCoreGoals = (values: CoreGoalsFormValues) => {
    saveProfile.mutate(withUpdatedGoals(profile ?? null, values), {
      onSuccess: () => toast({ title: 'Goals updated', variant: 'success' }),
    })
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div>
        <h1 className="text-xl font-semibold text-text">Goals</h1>
        <p className="mt-1 text-sm text-text-muted">Daily targets and custom goals, with progress from your logs.</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Daily &amp; monthly targets</CardTitle>
              <CardDescription>Drive every progress ring on Dashboard, Analytics, and Expenses.</CardDescription>
            </CardHeader>
            <CardContent>
              <CoreGoalsForm defaultValues={coreGoals} onSubmit={handleSaveCoreGoals} submitting={saveProfile.isPending} />
            </CardContent>
          </Card>

          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text">Custom goals</h2>
            <Button size="sm" variant="outline" onClick={() => setSheetOpen(true)}>
              <Plus className="h-4 w-4" /> New goal
            </Button>
          </div>

          {customGoals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No custom goals yet"
              description="Track something beyond the defaults — a training-block protein target, a weight goal, anything."
            />
          ) : (
            <div className="flex flex-col gap-2">
              {customGoals.map(({ goal, value, pct, remaining }) => (
                <GoalCard key={goal.id} goal={goal} value={value} pct={pct} remaining={remaining} />
              ))}
            </div>
          )}
        </>
      )}

      <CustomGoalSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </div>
  )
}
