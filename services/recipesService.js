// services/recipesService.js
import { marthaPost } from "./apiClient";

// L (list) — utilise select-recipes (?id = user_id)
export async function listRecipes(auth, userId) {
  const res = await marthaPost("select-recipes", { auth, body: { id: userId } });
  return res.data; // data = rows avec colonnes: id, category, name, duration_hours, duration_minutes, description, user_id
}

// R (read by id) — pas de query dédiée: on filtre côté client
export async function getRecipe(auth, userId, id) {
  const rows = await listRecipes(auth, userId);
  const r = rows.find((x) => x.id === id);
  if (!r) throw new Error("Recette introuvable");
  return r;
}

// C (insert) — INSERT attend user_id (obligatoire)
export async function createRecipe(auth, userId, recipe) {
  const payload = {
    category: Number(recipe.category),
    name: recipe.name,
    duration_hours: Number(recipe.duration_hours),
    duration_minutes: Number(recipe.duration_minutes),
    description: recipe.description,
    user_id: Number(userId), // IMPORTANT
  };
  const res = await marthaPost("insert-recipe", { auth, body: payload });
  return { id: res.lastInsertId };
}

// U (update) — UPDATE par id
export async function updateRecipe(auth, recipe) {
  if (!recipe?.id) throw new Error("ID manquant");
  const payload = {
    id: Number(recipe.id),
    category: Number(recipe.category),
    name: recipe.name,
    duration_hours: Number(recipe.duration_hours),
    duration_minutes: Number(recipe.duration_minutes),
    description: recipe.description,
  };
  await marthaPost("update-recipe", { auth, body: payload });
  return true;
}

// D (delete) — ta query exige id ET user_id (protection)
export async function deleteRecipe(auth, userId, id) {
  await marthaPost("delete-recipe", { auth, body: { id: Number(id), user_id: Number(userId) } });
  return true;
}
