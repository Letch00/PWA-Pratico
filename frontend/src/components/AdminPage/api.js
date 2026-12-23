const API_URL = "/api";

// pedido à API com o cookie da sessão (igual ao que já usam as salas e os pontos)
export async function api(path, options = {}) {
  const res = await fetch(API_URL + path, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      typeof data.message === "string" ? data.message : "Erro no pedido"
    );
  }

  return data;
}