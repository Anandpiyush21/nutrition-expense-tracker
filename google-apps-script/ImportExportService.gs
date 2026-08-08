function exportData_() {
  return {
    exportedAt: nowIso_(),
    version: 1,
    profile: profileGet_(),
    foods: foodsGetAll_(),
    recipes: recipesGetAll_(),
    mealLogs: mealLogsGetAll_(),
    dailySummaries: summariesGetAll_(),
    goals: goalsGetAll_(),
  };
}

function importData_(payload) {
  (payload.foods || []).forEach(foodsSave_);
  (payload.recipes || []).forEach(recipesSave_);
  (payload.mealLogs || []).forEach(mealLogsSave_);
  (payload.dailySummaries || []).forEach(summariesSave_);
  (payload.goals || []).forEach(goalsSave_);
  if (payload.profile) profileSave_(payload.profile);
}

/** Clears every data sheet's rows below the header. Irreversible — the client confirms with the user before calling this. */
function resetAll_() {
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    var sheet = getSheet_(name);
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.deleteRows(2, lastRow - 1);
    }
  });
}
