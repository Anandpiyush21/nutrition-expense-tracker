function recipeToRow_(recipe) {
  return {
    id: recipe.id,
    name: recipe.name,
    servings: recipe.servings,
    ingredients: recipe.ingredients || [],
    notes: recipe.notes || '',
    imageUrl: recipe.imageUrl || '',
    tags: recipe.tags || [],
    favorite: !!recipe.favorite,
    archived: !!recipe.archived,
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt,
  };
}

function rowToRecipe_(row) {
  return {
    id: row.id,
    name: row.name,
    servings: Number(row.servings) || 1,
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    notes: row.notes || undefined,
    imageUrl: row.imageUrl || undefined,
    tags: Array.isArray(row.tags) ? row.tags : [],
    favorite: !!row.favorite,
    archived: !!row.archived,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function recipesGetAll_() {
  return getAllRows_(getSheet_('Recipes')).map(rowToRecipe_);
}

function recipesSave_(recipe) {
  if (!recipe.id) throw new Error('Recipe.id is required');
  upsertById_(getSheet_('Recipes'), recipeToRow_(recipe));
  return recipe;
}

function recipesDelete_(id) {
  deleteById_(getSheet_('Recipes'), id);
}
