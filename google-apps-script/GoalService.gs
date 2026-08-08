function goalToRow_(goal) {
  return {
    id: goal.id,
    type: goal.type,
    label: goal.label,
    target: goal.target,
    unit: goal.unit,
    period: goal.period,
    startDate: goal.startDate,
    active: !!goal.active,
  };
}

function rowToGoal_(row) {
  return {
    id: row.id,
    type: row.type,
    label: row.label,
    target: Number(row.target) || 0,
    unit: row.unit,
    period: row.period,
    startDate: row.startDate,
    active: !!row.active,
  };
}

function goalsGetAll_() {
  return getAllRows_(getSheet_('Goals')).map(rowToGoal_);
}

function goalsSave_(goal) {
  if (!goal.id) throw new Error('Goal.id is required');
  upsertById_(getSheet_('Goals'), goalToRow_(goal));
  return goal;
}

function goalsDelete_(id) {
  deleteById_(getSheet_('Goals'), id);
}
