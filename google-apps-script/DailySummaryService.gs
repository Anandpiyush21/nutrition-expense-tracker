function summaryToRow_(summary) {
  var totals = summary.totals || {};
  return {
    date: summary.date,
    calories: totals.calories || 0,
    protein: totals.protein || 0,
    carbs: totals.carbs || 0,
    fat: totals.fat || 0,
    fiber: totals.fiber || 0,
    sugar: totals.sugar || 0,
    sodium: totals.sodium || 0,
    cost: totals.cost || 0,
    mealCount: summary.mealCount || 0,
    updatedAt: summary.updatedAt || nowIso_(),
  };
}

function rowToSummary_(row) {
  return {
    date: row.date,
    totals: {
      calories: Number(row.calories) || 0,
      protein: Number(row.protein) || 0,
      carbs: Number(row.carbs) || 0,
      fat: Number(row.fat) || 0,
      fiber: Number(row.fiber) || 0,
      sugar: Number(row.sugar) || 0,
      sodium: Number(row.sodium) || 0,
      cost: Number(row.cost) || 0,
    },
    mealCount: Number(row.mealCount) || 0,
    updatedAt: row.updatedAt,
  };
}

function summariesGetAll_() {
  return getAllRows_(getSheet_('DailySummary')).map(rowToSummary_);
}

function summariesSave_(summary) {
  if (!summary.date) throw new Error('DailySummary.date is required');
  var sheet = getSheet_('DailySummary');
  var headers = getHeaders_(sheet);
  var dateCol = headers.indexOf('date');
  var lastRow = sheet.getLastRow();
  var rowIndex = -1;
  if (lastRow >= 2) {
    var dates = sheet.getRange(2, dateCol + 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < dates.length; i++) {
      if (dates[i][0] === summary.date) {
        rowIndex = i + 2;
        break;
      }
    }
  }
  var row = objectToRow_(headers, summaryToRow_(summary));
  if (rowIndex === -1) sheet.appendRow(row);
  else sheet.getRange(rowIndex, 1, 1, row.length).setValues([row]);
}
