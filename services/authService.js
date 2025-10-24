// services/authService.js
import { marthaPost } from "./apiClient";
import { MARTHA_APP_AUTH } from "./config";

// Essaie les 2 variantes de login: {username,password} puis {username,pwd}
async function tryLoginVariants(username, password) {
  const u = username.trim();
  const p = password.trim();

  // Variante A: { username, password }
  try {
    const r = await marthaPost("select-user-auth", {
      auth: MARTHA_APP_AUTH,
      body: { username: u, password: p },
    });
    if (r.data?.length) return r.data[0];
  } catch (_) {}

  // Variante B: { username, pwd }
  try {
    const r = await marthaPost("select-user-auth", {
      auth: MARTHA_APP_AUTH,
      body: { username: u, pwd: p },
    });
    if (r.data?.length) return r.data[0];
  } catch (_) {}

  return null;
}

export async function loginWithMartha(username, password) {
  const user = await tryLoginVariants(username, password);
  if (!user) throw new Error("Identifiants invalides");
  return { auth: MARTHA_APP_AUTH, user };
}

export async function signupWithMartha(username, password) {
  if (!MARTHA_APP_AUTH) {
    throw new Error("Configuration signup manquante: MARTHA_APP_AUTH");
  }
  const u = username.trim();
  const p = password.trim();

  // ✅ ENVOIE LES 2 NOMS DE PARAMÈTRES pour matcher ta query insert-user
  // (que ce soit ?password ou ?pwd côté Martha)
  try {
    await marthaPost("insert-user", {
      auth: MARTHA_APP_AUTH,
      body: { username: u, password: p, pwd: p },
    });
  } catch (e) {
    const msg = String(e.message || "").toLowerCase();
    if (msg.includes("duplicate entry") || msg.includes("1062")) {
      throw new Error("Ce nom d’utilisateur est déjà pris. Choisis-en un autre ou connecte-toi.");
    }
    throw e;
  }

  // Auto-login (teste les 2 variantes)
  return loginWithMartha(u, p);
}
