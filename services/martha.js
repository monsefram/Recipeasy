// services/martha.js
import { MARTHA_APP_AUTH, MARTHA_BASE } from "./config";

// --- Helper générique, style prof (fetch + then + json) ---
export function marthaPost(queryName, body) {
  return fetch(`${MARTHA_BASE}/${encodeURIComponent(queryName)}/execute`, {
    method: "POST",
    headers: { auth: MARTHA_APP_AUTH, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }).then((r) => r.json()); // { success, data? , lastInsertId? , error? }
}

// --- Wrappers lisibles (comme la démo Items du prof) ---
export const selectUserAuth = (username, password) =>
  marthaPost("select-user-auth", { username, password });

export const insertUser = (username, password) =>
  marthaPost("insert-user", { username, password });

export const selectRecipes = (userId) =>
  marthaPost("select-recipes", { id: userId });

export const insertRecipe = (payload) =>
  marthaPost("insert-recipe", payload);

export const updateRecipe = (payload) =>
  marthaPost("update-recipe", payload);

export const deleteRecipe = (id, user_id) =>
  marthaPost("delete-recipe", { id, user_id });
