import { apiFetch } from "./config";

export function getSession() {
  const saved = localStorage.getItem("visitSession");
  if (saved) return Promise.resolve(saved);

  return apiFetch("/visits", { method: "POST" })
    .then((res) => res.json())
    .then((result) => {
      localStorage.setItem("visitSession", result.session._id);
      return result.session._id;
    });
}