
import { apiFetch } from "./config";

// evita criar duas sessões quando vários componentes pedem uma ao mesmo tempo
let creating = null;

export function getSession() {
  const saved = localStorage.getItem("visitSession");
  const savedToken = localStorage.getItem("visitSessionToken");

  if (saved && savedToken) {
    return Promise.resolve(saved);
  }

  if (saved && !savedToken) {
    localStorage.removeItem("visitSession");
  }

  if (creating) return creating;

  creating = apiFetch("/visits", { method: "POST" })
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

      // avisa as notificações de que há uma sessão nova
      window.dispatchEvent(new Event("visit-session"));

      return result.session._id;
    })
    .finally(() => {
      creating = null;
    });

  return creating;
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