import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { foodFormSchema, type FoodFormValues } from '../types/schema'
import { Label } from '@/components/ui/Label'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Switch'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/Select'

const MEAL_OPTIONS = ['breakfast', 'lunch', 'snack', 'dinner', 'lateNight'] as const
const UNIT_OPTIONS = ['g', 'ml', 'piece', 'serving'] as const

export interface FoodFormProps {
  defaultValues?: Partial<FoodFormValues>
  onSubmit: (values: FoodFormValues) => void
  onCancel: () => void
  submitLabel?: string
  submitting?: boolean
}

const DEFAULTS: FoodFormValues = {
  name: '',
  category: '',
  brand: '',
  servingAmount: 100,
  servingUnit: 'g',
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
  sugar: 0,
  sodium: 0,
  priceAmount: undefined,
  currency: 'INR',
  notes: '',
  tags: '',
  mealSuggestions: [],
  favorite: false,
}

export function FoodForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save food', submitting }: FoodFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FoodFormValues>({
    resolver: zodResolver(foodFormSchema),
    defaultValues: { ...DEFAULTS, ...defaultValues },
  })

  useEffect(() => {
    reset({ ...DEFAULTS, ...defaultValues })
  }, [defaultValues, reset])

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" className="mt-1.5" invalid={!!errors.name} {...register('name')} />
          {errors.name && <p className="mt-1 text-xs text-danger">{errors.name.message}</p>}
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <Input id="category" className="mt-1.5" placeholder="Protein, Fruit, Dairy…" invalid={!!errors.category} {...register('category')} />
          {errors.category && <p className="mt-1 text-xs text-danger">{errors.category.message}</p>}
        </div>
        <div>
          <Label htmlFor="brand">Brand (optional)</Label>
          <Input id="brand" className="mt-1.5" {...register('brand')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="servingAmount">Serving size</Label>
          <Input id="servingAmount" type="number" step="any" className="mt-1.5" invalid={!!errors.servingAmount} {...register('servingAmount')} />
          {errors.servingAmount && <p className="mt-1 text-xs text-danger">{errors.servingAmount.message}</p>}
        </div>
        <div>
          <Label>Unit</Label>
          <Controller
            control={control}
            name="servingUnit"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNIT_OPTIONS.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-text-muted">Nutrition (per serving)</p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {(['calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium'] as const).map((field) => (
            <div key={field}>
              <Label htmlFor={field} className="text-xs capitalize text-text-faint">
                {field}
              </Label>
              <Input id={field} type="number" step="any" className="mt-1" {...register(field)} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="priceAmount">Price (optional)</Label>
          <Input id="priceAmount" type="number" step="any" className="mt-1.5" {...register('priceAmount')} />
        </div>
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Input id="currency" placeholder="INR" className="mt-1.5" {...register('currency')} />
        </div>
      </div>

      <div>
        <Label htmlFor="tags">Tags (comma separated)</Label>
        <Input id="tags" className="mt-1.5" placeholder="high-protein, quick" {...register('tags')} />
      </div>

      <div>
        <p className="text-xs font-medium text-text-muted">Suggest for</p>
        <Controller
          control={control}
          name="mealSuggestions"
          render={({ field }) => (
            <div className="mt-2 flex flex-wrap gap-2">
              {MEAL_OPTIONS.map((meal) => {
                const active = field.value.includes(meal)
                return (
                  <button
                    key={meal}
                    type="button"
                    onClick={() =>
                      field.onChange(active ? field.value.filter((m) => m !== meal) : [...field.value, meal])
                    }
                    className={
                      active
                        ? 'rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent'
                        : 'rounded-full border border-border px-3 py-1.5 text-xs font-medium text-text-muted hover:bg-surface-hover'
                    }
                  >
                    {meal}
                  </button>
                )
              })}
            </div>
          )}
        />
      </div>

      <div>
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea id="notes" rows={2} className="mt-1.5" {...register('notes')} />
      </div>

      <div className="flex items-center justify-between rounded-[var(--radius-control)] border border-border px-3 py-2.5">
        <Label htmlFor="favorite" className="cursor-pointer">
          Mark as favorite
        </Label>
        <Controller
          control={control}
          name="favorite"
          render={({ field }) => <Switch id="favorite" checked={field.value} onCheckedChange={field.onChange} />}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
