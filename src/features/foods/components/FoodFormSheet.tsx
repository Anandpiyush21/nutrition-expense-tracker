import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/Sheet'
import { FoodForm } from './FoodForm'
import { useSaveFood } from '../hooks/useFoods'
import { formValuesToFood, foodToFormValues } from '../services/foodService'
import { useToast } from '@/providers/ToastProvider'
import type { Food } from '@/types/domain'
import type { FoodFormValues } from '../types/schema'

export interface FoodFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  food?: Food | null
}

export function FoodFormSheet({ open, onOpenChange, food }: FoodFormSheetProps) {
  const saveFood = useSaveFood()
  const { toast } = useToast()

  const handleSubmit = (values: FoodFormValues) => {
    const next = formValuesToFood(values, food ?? undefined)
    saveFood.mutate(next, {
      onSuccess: () => {
        toast({
          title: food ? 'Food updated' : 'Food created',
          description: next.name,
          variant: 'success',
        })
        onOpenChange(false)
      },
      onError: () => {
        toast({ title: 'Could not save food', variant: 'danger' })
      },
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{food ? 'Edit food' : 'New food'}</SheetTitle>
          <SheetDescription>
            {food ? 'Update nutrition facts and details.' : 'Add a food to your personal database.'}
          </SheetDescription>
        </SheetHeader>
        <FoodForm
          defaultValues={food ? foodToFormValues(food) : undefined}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          submitting={saveFood.isPending}
          submitLabel={food ? 'Save changes' : 'Create food'}
        />
      </SheetContent>
    </Sheet>
  )
}
