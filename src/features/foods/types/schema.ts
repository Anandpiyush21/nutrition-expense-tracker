import { z } from 'zod'

export const quantityUnitSchema = z.enum(['g', 'ml', 'piece', 'serving'])
export const mealTypeSchema = z.enum(['breakfast', 'lunch', 'snack', 'dinner', 'lateNight'])

export const foodFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  category: z.string().trim().min(1, 'Category is required').max(60),
  brand: z.string().trim().max(80).optional().or(z.literal('')),
  servingAmount: z.coerce.number().positive('Must be greater than 0'),
  servingUnit: quantityUnitSchema,
  calories: z.coerce.number().min(0),
  protein: z.coerce.number().min(0),
  carbs: z.coerce.number().min(0),
  fat: z.coerce.number().min(0),
  fiber: z.coerce.number().min(0),
  sugar: z.coerce.number().min(0),
  sodium: z.coerce.number().min(0),
  priceAmount: z.coerce.number().min(0).optional(),
  currency: z.string().trim().max(8).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  tags: z.string().trim().max(200).optional().or(z.literal('')), // comma-separated, split on submit
  mealSuggestions: z.array(mealTypeSchema),
  favorite: z.boolean(),
})

export type FoodFormValues = z.infer<typeof foodFormSchema>
