/**
 * One-time (and idempotent) spreadsheet initializer. Run setupSpreadsheet()
 * once from the Apps Script editor after binding this project to a new
 * Google Sheet — see README.md for the full walkthrough.
 */

var SHEET_SCHEMAS = {
  FoodDatabase: [
    'id', 'name', 'category', 'brand', 'tags', 'favorite',
    'servingAmount', 'servingUnit',
    'calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium',
    'priceAmount', 'currency', 'notes', 'imageUrl', 'barcode', 'mealSuggestions',
    'archived', 'createdAt', 'updatedAt',
  ],
  Recipes: [
    'id', 'name', 'servings', 'ingredients', 'notes', 'imageUrl', 'tags',
    'favorite', 'archived', 'createdAt', 'updatedAt',
  ],
  // Append-only: rows are never edited in place after the initial insert,
  // except to flip `deleted` to true. See docs/ARCHITECTURE.md §7.
  MealLogs: [
    'id', 'date', 'time', 'meal', 'foodId', 'sourceType', 'foodNameSnapshot',
    'quantityAmount', 'quantityUnit',
    'calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium',
    'costAmount', 'costCurrency', 'notes', 'photoUrl', 'mood', 'deleted', 'createdAt',
  ],
  // One row per date, upserted — always rebuildable by replaying MealLogs.
  DailySummary: [
    'date', 'calories', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium',
    'cost', 'mealCount', 'updatedAt',
  ],
  Goals: ['id', 'type', 'label', 'target', 'unit', 'period', 'startDate', 'active'],
  // Single-row sheet — one user per deployment. Multi-user support is a
  // documented future extension point, not implemented here (see docs/ROADMAP.md).
  Profile: [
    'id', 'name', 'units', 'heightCm', 'weightKg', 'targetWeightKg', 'age',
    'gender', 'activityLevel', 'theme', 'goals', 'mealTimes', 'currency',
    'createdAt', 'onboardedAt',
  ],
};

function setupSpreadsheet() {
  var ss = getSpreadsheet_();
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    var headers = SHEET_SCHEMAS[name];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  });

  // Remove the default blank "Sheet1" the Sheets UI creates, if it's still empty and unused.
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  Logger.log('Spreadsheet initialized with sheets: ' + Object.keys(SHEET_SCHEMAS).join(', '));
}
