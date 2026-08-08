import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/Sheet'
import { Label } from '@/components/ui/Label'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/Select'
import { customGoalFormSchema, type CustomGoalFormValues } from '../types/schema'
import { useSaveGoal } from '../hooks/useGoals'
import { useToast } from '@/providers/ToastProvider'

const TYPE_OPTIONS: { value: CustomGoalFormValues['type']; label: string }[] = [
  { value: 'calories', label: 'Calories' },
  { value: 'protein', label: 'Protein' },
  { value: 'carbs', label: 'Carbs' },
  { value: 'fat', label: 'Fat' },
  { value: 'fiber', label: 'Fiber' },
  { value: 'budget', label: 'Budget' },
  { value: 'weight', label: 'Weight' },
  { value: 'custom', label: 'Custom (manual tracking)' },
]

const PERIOD_OPTIONS = ['daily', 'weekly', 'monthly'] as const

export function CustomGoalSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const saveGoal = useSaveGoal()
  const { toast } = useToast()

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<CustomGoalFormValues>({
    resolver: zodResolver(customGoalFormSchema),
    defaultValues: { label: '', type: 'calories', target: 0, unit: 'kcal', period: 'daily' },
  })

  const submit = (values: CustomGoalFormValues) => {
    saveGoal.mutate(
      {
        id: crypto.randomUUID(),
        type: values.type,
        label: values.label.trim(),
        target: values.target,
        unit: values.unit.trim(),
        period: values.period,
        startDate: new Date().toISOString().slice(0, 10),
        active: true,
      },
      {
        onSuccess: () => {
          toast({ title: 'Goal created', description: values.label, variant: 'success' })
          reset()
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>New goal</SheetTitle>
          <SheetDescription>Track calories, protein, budget, weight, or anything custom.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="label">Label</Label>
            <Input id="label" className="mt-1.5" placeholder="e.g. Marathon training protein" invalid={!!errors.label} {...register('label')} />
            {errors.label && <p className="mt-1 text-xs text-danger">{errors.label.message}</p>}
          </div>

          <div>
            <Label>Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="target">Target</Label>
              <Input id="target" type="number" step="any" className="mt-1.5" invalid={!!errors.target} {...register('target')} />
              {errors.target && <p className="mt-1 text-xs text-danger">{errors.target.message}</p>}
            </div>
            <div>
              <Label htmlFor="unit">Unit</Label>
              <Input id="unit" className="mt-1.5" placeholder="kcal, g, INR…" invalid={!!errors.unit} {...register('unit')} />
            </div>
          </div>

          <div>
            <Label>Period</Label>
            <Controller
              control={control}
              name="period"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PERIOD_OPTIONS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveGoal.isPending}>
              Create goal
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
