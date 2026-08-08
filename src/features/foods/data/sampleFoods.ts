import type { Food, MealType, NutritionFacts, Price, QuantityUnit } from '@/types/domain'

interface SampleFoodSeed {
  name: string
  category: string
  brand?: string
  servingAmount: number
  servingUnit: QuantityUnit
  nutrition: NutritionFacts
  price?: Price
  tags?: string[]
  mealSuggestions?: MealType[]
}

// Realistic per-serving values, sourced from common nutrition-label
// averages. Prices are illustrative Indian market rates (INR) — every user
// is expected to override them to match their own market when they
// customize the database (see FoodForm's currency field).
const SEEDS: SampleFoodSeed[] = [
  { name: 'Boiled Egg', category: 'Protein', servingAmount: 1, servingUnit: 'piece', nutrition: { calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0, sugar: 0.6, sodium: 62 }, price: { amount: 8, currency: 'INR' }, tags: ['high-protein', 'quick'], mealSuggestions: ['breakfast'] },
  { name: 'Banana', category: 'Fruit', servingAmount: 1, servingUnit: 'piece', nutrition: { calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1, sugar: 14, sodium: 1 }, price: { amount: 5, currency: 'INR' }, tags: ['fruit'], mealSuggestions: ['breakfast', 'snack'] },
  { name: 'Black Coffee', category: 'Beverage', servingAmount: 250, servingUnit: 'ml', nutrition: { calories: 2, protein: 0.3, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 5 }, price: { amount: 10, currency: 'INR' }, mealSuggestions: ['breakfast', 'snack'] },
  { name: 'Whole Milk', category: 'Dairy', servingAmount: 250, servingUnit: 'ml', nutrition: { calories: 150, protein: 8, carbs: 12, fat: 8, fiber: 0, sugar: 12, sodium: 105 }, price: { amount: 15, currency: 'INR' }, mealSuggestions: ['breakfast'] },
  { name: 'Rolled Oats', category: 'Grain', servingAmount: 100, servingUnit: 'g', nutrition: { calories: 379, protein: 13.2, carbs: 67.7, fat: 6.5, fiber: 10.1, sugar: 0.99, sodium: 6 }, price: { amount: 25, currency: 'INR' }, tags: ['fiber'], mealSuggestions: ['breakfast'] },
  { name: 'Whey Protein Scoop', category: 'Supplement', brand: 'Generic', servingAmount: 30, servingUnit: 'g', nutrition: { calories: 120, protein: 24, carbs: 3, fat: 1.5, fiber: 0, sugar: 2, sodium: 130 }, price: { amount: 60, currency: 'INR' }, tags: ['high-protein', 'supplement'], mealSuggestions: ['breakfast', 'snack'] },
  { name: 'White Rice (cooked)', category: 'Grain', servingAmount: 200, servingUnit: 'g', nutrition: { calories: 260, protein: 4.8, carbs: 56.8, fat: 0.4, fiber: 0.8, sugar: 0.1, sodium: 2 }, price: { amount: 15, currency: 'INR' }, mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Grilled Chicken Breast', category: 'Protein', servingAmount: 150, servingUnit: 'g', nutrition: { calories: 248, protein: 46.5, carbs: 0, fat: 5.4, fiber: 0, sugar: 0, sodium: 111 }, price: { amount: 90, currency: 'INR' }, tags: ['high-protein'], mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Paneer (cottage cheese)', category: 'Dairy', servingAmount: 100, servingUnit: 'g', nutrition: { calories: 265, protein: 18.3, carbs: 3.6, fat: 20.8, fiber: 0, sugar: 3.6, sodium: 18 }, price: { amount: 60, currency: 'INR' }, tags: ['high-protein', 'vegetarian'], mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Plain Curd / Yogurt', category: 'Dairy', servingAmount: 150, servingUnit: 'g', nutrition: { calories: 89, protein: 5.4, carbs: 6.8, fat: 4.3, fiber: 0, sugar: 6.8, sodium: 68 }, price: { amount: 20, currency: 'INR' }, mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Chapati (whole wheat)', category: 'Grain', servingAmount: 1, servingUnit: 'piece', nutrition: { calories: 104, protein: 3.1, carbs: 18, fat: 2.5, fiber: 2.8, sugar: 0.4, sodium: 152 }, price: { amount: 8, currency: 'INR' }, mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Mixed Green Salad', category: 'Vegetable', servingAmount: 150, servingUnit: 'g', nutrition: { calories: 35, protein: 1.8, carbs: 6.5, fat: 0.3, fiber: 2.5, sugar: 2.8, sodium: 20 }, price: { amount: 30, currency: 'INR' }, tags: ['low-calorie'], mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Protein Lassi', category: 'Beverage', servingAmount: 300, servingUnit: 'ml', nutrition: { calories: 210, protein: 18, carbs: 22, fat: 4, fiber: 0.5, sugar: 18, sodium: 90 }, price: { amount: 50, currency: 'INR' }, tags: ['high-protein'], mealSuggestions: ['snack'] },
  { name: 'Mixed Nuts', category: 'Snack', servingAmount: 30, servingUnit: 'g', nutrition: { calories: 173, protein: 5, carbs: 6.1, fat: 15, fiber: 2.6, sugar: 1.1, sodium: 2 }, price: { amount: 40, currency: 'INR' }, tags: ['snack'], mealSuggestions: ['snack'] },
  { name: 'Apple', category: 'Fruit', servingAmount: 1, servingUnit: 'piece', nutrition: { calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4, sugar: 19, sodium: 2 }, price: { amount: 25, currency: 'INR' }, mealSuggestions: ['snack'] },
  { name: 'Lentil Curry (Dal)', category: 'Legume', servingAmount: 200, servingUnit: 'g', nutrition: { calories: 230, protein: 12.8, carbs: 34, fat: 5, fiber: 8.8, sugar: 2.4, sodium: 380 }, price: { amount: 25, currency: 'INR' }, tags: ['vegetarian', 'fiber'], mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Salmon Fillet', category: 'Protein', servingAmount: 150, servingUnit: 'g', nutrition: { calories: 280, protein: 39, carbs: 0, fat: 13, fiber: 0, sugar: 0, sodium: 75 }, price: { amount: 350, currency: 'INR' }, tags: ['high-protein', 'omega-3'], mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Peanut Butter', category: 'Spread', servingAmount: 32, servingUnit: 'g', nutrition: { calories: 190, protein: 8, carbs: 6, fat: 16, fiber: 2, sugar: 3, sodium: 140 }, price: { amount: 25, currency: 'INR' }, mealSuggestions: ['breakfast', 'snack'] },
  { name: 'Broccoli (steamed)', category: 'Vegetable', servingAmount: 150, servingUnit: 'g', nutrition: { calories: 51, protein: 4.2, carbs: 10, fat: 0.6, fiber: 3.8, sugar: 2.5, sodium: 47 }, price: { amount: 35, currency: 'INR' }, tags: ['fiber', 'low-calorie'], mealSuggestions: ['lunch', 'dinner'] },
  { name: 'Dark Chocolate (70%)', category: 'Snack', servingAmount: 20, servingUnit: 'g', nutrition: { calories: 107, protein: 1.4, carbs: 9.7, fat: 7.2, fiber: 2.2, sugar: 6.8, sodium: 2 }, price: { amount: 35, currency: 'INR' }, mealSuggestions: ['snack'] },
]

export function buildSampleFoods(): Food[] {
  const now = new Date().toISOString()
  return SEEDS.map((seed) => ({
    id: crypto.randomUUID(),
    name: seed.name,
    category: seed.category,
    brand: seed.brand,
    tags: seed.tags ?? [],
    favorite: false,
    servingSize: { amount: seed.servingAmount, unit: seed.servingUnit },
    nutrition: seed.nutrition,
    price: seed.price,
    mealSuggestions: seed.mealSuggestions ?? [],
    archived: false,
    createdAt: now,
    updatedAt: now,
  }))
}
