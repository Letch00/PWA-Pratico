import { useCallback, useEffect, useState } from "react";
import "./styles.module.scss";

const API_URL = "/api";
const PAGE_SIZE = 3;
const ROLES = { admin: "Administrador", gestor: "Gestor", utilizador: "Utilizador" };

async function api(path, options = {}) {
  const res = await fetch(API_URL + path, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const messages = {
      401: "A sessão expirou. Inicie sessão novamente.",
      403: "Não tem permissão para esta operação.",
    };
    const message = typeof data.message === "string" ? data.message : null;
    const error = new Error(
      message && res.status !== 401 && message !== "Forbidden"
        ? message
        : messages[res.status] || "Não foi possível concluir o pedido."
    );
    error.status = res.status;
    throw error;
  }
  return data;
}

/* ---------- lista paginada ---------- */

function useList(buildUrl, key) {
  const [page, setPage] = useState(0);
  const [state, setState] = useState({ items: [], total: 0, hasMore: false, loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api(buildUrl(page));
      const total = data.pagination?.total ?? data.pagination?.totalItems ?? data.total ?? data[key]?.length ?? 0;

      setState({
        items: data[key] || [],
        total,
        hasMore: data.pagination?.hasMore ?? false,
        loading: false,
        error: null,
      });
    } catch (error) {
      setState({ items: [], total: 0, hasMore: false, loading: false, error });
    }
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  return { ...state, page, setPage };
}

/* ---------- cartão de visualização ---------- */

function ViewCard({ title, subtitle, list, label, detail }) {
  return (
    <section className="ga-card">
      <div className="ga-card-header">
        <h2>
          {title} {!list.loading && <span className="ga-badge">({list.total})</span>}
        </h2>
        <p className="ga-muted">{subtitle}</p>
      </div>

      {list.loading && !list.items.length && <p className="ga-muted">A carregar…</p>}
      {list.error && <p className="ga-msg ga-error" role="alert">{list.error.message}</p>}
      {!list.loading && !list.error && !list.items.length && <p className="ga-muted">Sem registos.</p>}

      <ul className="ga-list">
        {list.items.slice(0, 3).map((item) => (
          <li key={item._id} className="ga-row">
            <span>
              <strong>{label(item)}</strong>
              <small>{detail(item)}</small>
            </span>
          </li>
        ))}
      </ul>

      {(list.page > 0 || list.hasMore) && (
        <div className="ga-pager">
          <button type="button" disabled={list.page === 0} onClick={() => list.setPage(list.page - 1)}>
            ← Anterior
          </button>
          <span>Página {list.page + 1}</span>
          <button type="button" disabled={!list.hasMore} onClick={() => list.setPage(list.page + 1)}>
            Seguinte →
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- página ---------- */

export default function ManagePage() {
  const [role, setRole] = useState(undefined);
  const [allRooms, setAllRooms] = useState([]);

  const users = useList((p) => `/users?limit=${PAGE_SIZE}&skip=${p}`, "users");
  const rooms = useList((p) => `/rooms?limit=${PAGE_SIZE}&page=${p + 1}`, "data");
  const points = useList((p) => `/points/backoffice?limit=${PAGE_SIZE}&page=${p + 1}`, "data");

  useEffect(() => {
    api("/rooms?limit=100")
      .then((r) => setAllRooms(r.data || []))
      .catch(() => {});

    api("/users/perfil")
      .then((r) => {
        const scope = r.data?.role?.scope;
        setRole(scope ? String(scope).toLowerCase() : null);
      })
      .catch(() => setRole(null));
  }, []);

  const isAdmin = role === "admin";
  const isGestor = role === "gestor";
  const isUser = role === "utilizador";
  const canManage = isAdmin || isGestor;

  const roomById = Object.fromEntries(allRooms.map((r) => [r._id, r]));

  if (role === undefined) {
    return (
      <div className="ga-page">
        <p className="ga-muted">A carregar permissões…</p>
      </div>
    );
  }

  if (!canManage && !isUser) {
    return (
      <div className="ga-page">
        <p className="ga-msg ga-error" role="alert">
          Não tem permissão para aceder a esta área.
        </p>
      </div>
    );
  }

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Resumo do museu</h1>
      <p className="ga-muted">Visão geral dos utilizadores, salas do museu e pontos de interesse.</p>
      <div className="ga-grid">
        {isAdmin && (
          <ViewCard
            title="Utilizadores"
            subtitle="Contas e permissões"
            list={users}
            label={(u) => u.username}
            detail={(u) =>
              `${ROLES[u.role?.scope] || "Utilizador"}${
                u.status === "pending" ? " · Pendente" : ""
              }`
            }
          />
        )}

        <ViewCard
          title="Salas"
          subtitle="Espaços do museu"
          list={rooms}
          label={(r) => r.name}
          detail={(r) =>
            [r.number ? `Sala ${r.number}` : "Sem número", r.available ? "Disponível" : "Indisponível"]
              .join(" · ")
          }
        />

        <ViewCard
          title="Pontos de interesse"
          subtitle="Conteúdos do guia"
          list={points}
          label={(p) => p.title}
          detail={(p) =>
            [
              roomById[p.room]?.number && `Sala ${roomById[p.room].number}`,
              p.category,
              p.published ? "Publicado" : "Rascunho",
            ]
              .filter(Boolean)
              .join(" · ")
          }
        />
      </div>
    </div>
  );
}
