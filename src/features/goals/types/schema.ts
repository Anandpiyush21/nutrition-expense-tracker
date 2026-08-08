import { z } from 'zod'

export const coreGoalsFormSchema = z.object({
  calories: z.coerce.number().min(0),
  protein: z.coerce.number().min(0),
  carbs: z.coerce.number().min(0),
  fat: z.coerce.number().min(0),
  fiber: z.coerce.number().min(0),
  water: z.coerce.number().min(0),
  budgetMonthly: z.coerce.number().min(0),
})
export type CoreGoalsFormValues = z.infer<typeof coreGoalsFormSchema>

export const goalPeriodSchema = z.enum(['daily', 'weekly', 'monthly'])
export const goalTypeOptionSchema = z.enum(['calories', 'protein', 'carbs', 'fat', 'fiber', 'budget', 'weight', 'custom'])

export const customGoalFormSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(60),
  type: goalTypeOptionSchema,
  target: z.coerce.number().positive('Must be greater than 0'),
  unit: z.string().trim().min(1, 'Unit is required').max(20),
  period: goalPeriodSchema,
})
export type CustomGoalFormValues = z.infer<typeof customGoalFormSchema>
