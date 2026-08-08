import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { coreGoalsFormSchema, type CoreGoalsFormValues } from '../types/schema'
import { Label } from '@/components/ui/Label'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const FIELDS: { key: keyof CoreGoalsFormValues; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal / day' },
  { key: 'protein', label: 'Protein', unit: 'g / day' },
  { key: 'carbs', label: 'Carbs', unit: 'g / day' },
  { key: 'fat', label: 'Fat', unit: 'g / day' },
  { key: 'fiber', label: 'Fiber', unit: 'g / day' },
  { key: 'water', label: 'Water', unit: 'ml / day' },
  { key: 'budgetMonthly', label: 'Food budget', unit: '/ month' },
]

export function CoreGoalsForm({ defaultValues, onSubmit, submitting }: { defaultValues: CoreGoalsFormValues; onSubmit: (v: CoreGoalsFormValues) => void; submitting?: boolean }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<CoreGoalsFormValues>({
    resolver: zodResolver(coreGoalsFormSchema),
    defaultValues,
  })

  useEffect(() => reset(defaultValues), [defaultValues, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map(({ key, label, unit }) => (
          <div key={key}>
            <Label htmlFor={key}>{label}</Label>
            <div className="mt-1.5 flex items-center gap-2">
              <Input id={key} type="number" step="any" invalid={!!errors[key]} {...register(key)} />
            </div>
            <p className="mt-1 text-xs text-text-faint">{unit}</p>
          </div>
        ))}
      </div>
      <Button type="submit" loading={submitting} disabled={!isDirty} className="self-start">
        Save goals
      </Button>
    </form>
  )
}
