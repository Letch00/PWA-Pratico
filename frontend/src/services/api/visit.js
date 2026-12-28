
import { apiFetch } from "./config";

export function getSession() {
  const saved = localStorage.getItem("visitSession");
  const savedToken = localStorage.getItem("visitSessionToken");

  if (saved && savedToken) {
    return Promise.resolve(saved);
  }

  if (saved && !savedToken) {
    localStorage.removeItem("visitSession");
  }

  return apiFetch("/visits", { method: "POST" })
    .then(async (res) => {
      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.message || "Não foi possível iniciar a visita."
        );
      }

      localStorage.setItem("visitSession", result.session._id);

      if (result.session.token) {
        localStorage.setItem(
          "visitSessionToken",
          result.session.token
        );
      }

      return result.session._id;
    });
}

export async function getSessionCredentials() {
  const sessionId = await getSession();

  const token = localStorage.getItem("visitSessionToken");

  if (!token) {
    throw new Error(
      "A sessão de visita não tem token. Inicia uma nova visita."
    );
  }

  return { sessionId, token };
}
