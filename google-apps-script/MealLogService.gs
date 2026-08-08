function mealLogToRow_(log) {
  return {
    id: log.id,
    date: log.date,
    time: log.time,
    meal: log.meal,
    foodId: log.foodId || '',
    sourceType: log.sourceType || 'food',
    foodNameSnapshot: log.foodNameSnapshot,
    quantityAmount: log.quantity ? log.quantity.amount : 0,
    quantityUnit: log.quantity ? log.quantity.unit : 'g',
    calories: log.nutritionSnapshot ? log.nutritionSnapshot.calories : 0,
    protein: log.nutritionSnapshot ? log.nutritionSnapshot.protein : 0,
    carbs: log.nutritionSnapshot ? log.nutritionSnapshot.carbs : 0,
    fat: log.nutritionSnapshot ? log.nutritionSnapshot.fat : 0,
    fiber: log.nutritionSnapshot ? log.nutritionSnapshot.fiber : 0,
    sugar: log.nutritionSnapshot ? log.nutritionSnapshot.sugar : 0,
    sodium: log.nutritionSnapshot ? log.nutritionSnapshot.sodium : 0,
    costAmount: log.costSnapshot ? log.costSnapshot.amount : '',
    costCurrency: log.costSnapshot ? log.costSnapshot.currency : '',
    notes: log.notes || '',
    photoUrl: log.photoUrl || '',
    mood: log.mood || '',
    deleted: !!log.deleted,
    createdAt: log.createdAt,
  };
}

function rowToMealLog_(row) {
  return {
    id: row.id,
    date: row.date,
    time: row.time,
    meal: row.meal,
    foodId: row.foodId || null,
    sourceType: row.sourceType || 'food',
    foodNameSnapshot: row.foodNameSnapshot,
    quantity: { amount: Number(row.quantityAmount) || 0, unit: row.quantityUnit || 'g' },
    nutritionSnapshot: {
      calories: Number(row.calories) || 0,
      protein: Number(row.protein) || 0,
      carbs: Number(row.carbs) || 0,
      fat: Number(row.fat) || 0,
      fiber: Number(row.fiber) || 0,
      sugar: Number(row.sugar) || 0,
      sodium: Number(row.sodium) || 0,
    },
    costSnapshot: row.costAmount !== '' && row.costAmount !== undefined
      ? { amount: Number(row.costAmount), currency: row.costCurrency || 'USD' }
      : undefined,
    notes: row.notes || undefined,
    photoUrl: row.photoUrl || undefined,
    mood: row.mood || undefined,
    deleted: !!row.deleted,
    createdAt: row.createdAt,
  };
}

function mealLogsGetAll_() {
  return getAllRows_(getSheet_('MealLogs')).map(rowToMealLog_);
}

/** Always appends — matches "never overwrite logs" (docs/ARCHITECTURE.md §7). Edits from the client arrive as a new saveMealLog call with the same id only when the id is new; existing ids are never expected to be re-saved. */
function mealLogsSave_(log) {
  if (!log.id) throw new Error('MealLog.id is required');
  var sheet = getSheet_('MealLogs');
  var existingRow = findRowIndexById_(sheet, log.id);
  if (existingRow === -1) {
    var headers = getHeaders_(sheet);
    sheet.appendRow(objectToRow_(headers, mealLogToRow_(log)));
  }
  return log;
}

function mealLogsDelete_(id) {
  softDeleteById_(getSheet_('MealLogs'), id);
}
