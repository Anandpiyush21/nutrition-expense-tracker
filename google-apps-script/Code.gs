/**
 * Web App entry points. Deploy this project as a Web App (Deploy > New
 * deployment > Web app) — see README.md for the full walkthrough. Apps
 * Script Web Apps expose exactly one URL, so every read is a GET with an
 * `?action=` query param and every write is a POST with `{ action, ... }`
 * JSON in the body — matching src/storage/google-sheets/GoogleSheetsProvider.ts
 * on the client.
 */

var GET_ACTIONS = {
  getFoods: function () { return foodsGetAll_(); },
  getRecipes: function () { return recipesGetAll_(); },
  getMealLogs: function () { return mealLogsGetAll_(); },
  getDailySummaries: function () { return summariesGetAll_(); },
  getProfile: function () { return profileGet_(); },
  getGoals: function () { return goalsGetAll_(); },
  exportData: function () { return exportData_(); },
};

var POST_ACTIONS = {
  saveFood: function (body) { return foodsSave_(body.food); },
  deleteFood: function (body) { foodsDelete_(body.id); return null; },
  saveRecipe: function (body) { return recipesSave_(body.recipe); },
  deleteRecipe: function (body) { recipesDelete_(body.id); return null; },
  saveMealLog: function (body) { return mealLogsSave_(body.log); },
  deleteMealLog: function (body) { mealLogsDelete_(body.id); return null; },
  saveDailySummary: function (body) { summariesSave_(body.summary); return null; },
  saveProfile: function (body) { return profileSave_(body.profile); },
  saveGoal: function (body) { return goalsSave_(body.goal); },
  deleteGoal: function (body) { goalsDelete_(body.id); return null; },
  importData: function (body) { importData_(body.payload); return null; },
  resetAll: function () { resetAll_(); return null; },
};

function doGet(e) {
  return handleRequest_(e.parameter.action, e.parameter, function () {
    var handler = GET_ACTIONS[e.parameter.action];
    if (!handler) throw new Error('Unknown action: ' + e.parameter.action);
    return handler();
  });
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return errorResponse_('Invalid JSON body');
  }
  return handleRequest_(body.action, body, function () {
    var handler = POST_ACTIONS[body.action];
    if (!handler) throw new Error('Unknown action: ' + body.action);
    return handler(body);
  });
}

function handleRequest_(action, params, run) {
  var lock = LockService.getScriptLock();
  try {
    if (!isAuthorized_(params)) {
      return errorResponse_('Unauthorized');
    }
    lock.waitLock(10000);
    var data = run();
    return successResponse_(data);
  } catch (err) {
    return errorResponse_(err && err.message ? err.message : err);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Optional shared-secret check. Set one with:
 *   PropertiesService.getScriptProperties().setProperty('API_TOKEN', '<secret>')
 * from the Apps Script editor console, then configure the same value as
 * VITE_GOOGLE_SHEETS_API_TOKEN in the frontend's .env. Leave API_TOKEN unset
 * to accept any request — acceptable only if the Web App's execution
 * setting requires the caller to be logged into your own Google account
 * (see README.md "Security recommendations").
 */
function isAuthorized_(params) {
  var required = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  if (!required) return true;
  return params.token === required;
}
