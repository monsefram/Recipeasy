import { insertUser, selectUserAuth } from "./martha";
import { MARTHA_APP_AUTH } from "./config";

// Login (await + contrôle success/data)
export async function loginWithMartha(username, password) {
  const u = username.trim();
  const p = password.trim();

  const res = await selectUserAuth(u, p); // { success, data? }
  if (!res.success) throw new Error(res.error || "Erreur Martha (auth)");
  if (!res.data || !res.data.length) throw new Error("Identifiants invalides");

  return { auth: MARTHA_APP_AUTH, user: res.data[0] }; // { id, username }
}

// Signup puis auto-login
export async function signupWithMartha(username, password) {
  const u = username.trim();
  const p = password.trim();

  const ins = await insertUser(u, p);     // { success, lastInsertId?, error? }
  if (!ins.success) {
    const msg = String(ins.error || "");
    if (msg.includes("1062") || msg.toLowerCase().includes("duplicate")) {
      throw new Error("Ce nom d’utilisateur est déjà pris. Choisis-en un autre ou connecte-toi.");
    }
    throw new Error(ins.error || "Erreur d’inscription");
  }
  return loginWithMartha(u, p);
}
