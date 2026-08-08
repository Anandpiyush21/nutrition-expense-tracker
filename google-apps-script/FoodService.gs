/** Converts between the flat FoodDatabase row shape and the nested Food JSON the client sends/expects. */
function foodToRow_(food) {
  return {
    id: food.id,
    name: food.name,
    category: food.category,
    brand: food.brand || '',
    tags: food.tags || [],
    favorite: !!food.favorite,
    servingAmount: food.servingSize ? food.servingSize.amount : 0,
    servingUnit: food.servingSize ? food.servingSize.unit : 'g',
    calories: food.nutrition ? food.nutrition.calories : 0,
    protein: food.nutrition ? food.nutrition.protein : 0,
    carbs: food.nutrition ? food.nutrition.carbs : 0,
    fat: food.nutrition ? food.nutrition.fat : 0,
    fiber: food.nutrition ? food.nutrition.fiber : 0,
    sugar: food.nutrition ? food.nutrition.sugar : 0,
    sodium: food.nutrition ? food.nutrition.sodium : 0,
    priceAmount: food.price ? food.price.amount : '',
    currency: food.price ? food.price.currency : '',
    notes: food.notes || '',
    imageUrl: food.imageUrl || '',
    barcode: food.barcode || '',
    mealSuggestions: food.mealSuggestions || [],
    archived: !!food.archived,
    createdAt: food.createdAt,
    updatedAt: food.updatedAt,
  };
}

function rowToFood_(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    brand: row.brand || undefined,
    tags: Array.isArray(row.tags) ? row.tags : [],
    favorite: !!row.favorite,
    servingSize: { amount: Number(row.servingAmount) || 0, unit: row.servingUnit || 'g' },
    nutrition: {
      calories: Number(row.calories) || 0,
      protein: Number(row.protein) || 0,
      carbs: Number(row.carbs) || 0,
      fat: Number(row.fat) || 0,
      fiber: Number(row.fiber) || 0,
      sugar: Number(row.sugar) || 0,
      sodium: Number(row.sodium) || 0,
    },
    price: row.priceAmount !== '' && row.priceAmount !== undefined
      ? { amount: Number(row.priceAmount), currency: row.currency || 'USD' }
      : undefined,
    notes: row.notes || undefined,
    imageUrl: row.imageUrl || undefined,
    barcode: row.barcode || undefined,
    mealSuggestions: Array.isArray(row.mealSuggestions) ? row.mealSuggestions : [],
    archived: !!row.archived,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function foodsGetAll_() {
  var sheet = getSheet_('FoodDatabase');
  return getAllRows_(sheet).map(rowToFood_);
}

function foodsSave_(food) {
  if (!food.id) throw new Error('Food.id is required');
  var sheet = getSheet_('FoodDatabase');
  upsertById_(sheet, foodToRow_(food));
  return food;
}

function foodsDelete_(id) {
  deleteById_(getSheet_('FoodDatabase'), id);
}
