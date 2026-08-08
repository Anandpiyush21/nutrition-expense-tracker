var PROFILE_ROW_ID = 'me';

function profileToRow_(profile) {
  return {
    id: PROFILE_ROW_ID,
    name: profile.name,
    units: profile.units,
    heightCm: profile.heightCm || '',
    weightKg: profile.weightKg || '',
    targetWeightKg: profile.targetWeightKg || '',
    age: profile.age || '',
    gender: profile.gender,
    activityLevel: profile.activityLevel,
    theme: profile.theme,
    goals: profile.goals || {},
    mealTimes: profile.mealTimes || {},
    currency: profile.currency,
    createdAt: profile.createdAt,
    onboardedAt: profile.onboardedAt || '',
  };
}

function rowToProfile_(row) {
  return {
    id: PROFILE_ROW_ID,
    name: row.name,
    units: row.units,
    heightCm: row.heightCm === '' ? undefined : Number(row.heightCm),
    weightKg: row.weightKg === '' ? undefined : Number(row.weightKg),
    targetWeightKg: row.targetWeightKg === '' ? undefined : Number(row.targetWeightKg),
    age: row.age === '' ? undefined : Number(row.age),
    gender: row.gender,
    activityLevel: row.activityLevel,
    theme: row.theme,
    goals: row.goals && typeof row.goals === 'object' ? row.goals : {},
    mealTimes: row.mealTimes && typeof row.mealTimes === 'object' ? row.mealTimes : {},
    currency: row.currency,
    createdAt: row.createdAt,
    onboardedAt: row.onboardedAt || null,
  };
}

function profileGet_() {
  var rows = getAllRows_(getSheet_('Profile'));
  if (rows.length === 0) return null;
  return rowToProfile_(rows[0]);
}

function profileSave_(profile) {
  var sheet = getSheet_('Profile');
  var headers = getHeaders_(sheet);
  var row = objectToRow_(headers, profileToRow_(profile));
  if (sheet.getLastRow() < 2) {
    sheet.appendRow(row);
  } else {
    sheet.getRange(2, 1, 1, row.length).setValues([row]);
  }
  return profileGet_();
}
