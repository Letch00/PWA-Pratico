import { useCallback, useEffect, useState } from "react";
import "./styles.module.scss";

const API_URL = "/api";
const PAGE_SIZE = 5;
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

const lines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);

/* ---------- conversão registo <-> formulário ---------- */

const userForm = (u) => ({
  username: u.username || "",
  email: u.email || "",
  phoneNumber: u.phoneNumber || "",
  scope: u.role?.scope || "utilizador",
  status: u.status || "pending",
  password: "",
});

const userBody = ({ scope, password, ...f }) => ({
  ...f,
  role: { name: ROLES[scope], scope },
  ...(password && { password }),
});

const roomForm = (r) => ({
  name: r.name || "",
  number: r.number || "",
  category: r.category || "",
  description: r.description || "",
  available: String(r.available ?? false),
});

const roomBody = (f) => ({ ...f, available: f.available === "true" });

const pointForm = (p) => ({
  title: p.title || "",
  description: p.description || "",
  room: p.room || "",
  category: p.category || "",
  published: String(Boolean(p.published)),
  image: p.image || "",
  gallery: (p.gallery || []).join("\n"),
  videos: (p.videos || []).join("\n"),
  documents: (p.documents || []).map((d) => `${d.name} | ${d.url}`).join("\n"),
});

const pointBody = (f) => ({
  ...f,
  published: f.published === "true",
  gallery: lines(f.gallery),
  videos: lines(f.videos),
  documents: lines(f.documents).map((line) => {
    const [name, ...rest] = line.split("|").map((s) => s.trim());
    return { name, url: rest.join("|") || name };
  }),
});

/* ---------- lista paginada ---------- */

function useList(buildUrl, key) {
  const [page, setPage] = useState(0);
  const [state, setState] = useState({ items: [], hasMore: false, loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api(buildUrl(page));
      setState({ items: data[key], hasMore: data.pagination.hasMore, loading: false, error: null });
    } catch (error) {
      setState({ items: [], hasMore: false, loading: false, error });
    }
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  return { ...state, page, setPage, reload: load };
}

/* ---------- cartão genérico ---------- */

function Field({ label, type = "text", options, value, onChange, ...props }) {
  const change = (e) => onChange(e.target.value);
  return (
    <label className="ga-field">
      <span>{label}</span>
      {options ? (
        <select value={value} onChange={change} {...props}>
          {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea rows={3} value={value} onChange={change} {...props} />
      ) : (
        <input type={type} value={value} onChange={change} {...props} />
      )}
    </label>
  );
}

function EditCard({ title, subtitle, list, label, detail, toForm, toBody, endpoint, fields, locked, onSaved }) {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const select = useCallback((item) => {
    setSelected(item);
    setForm(item ? toForm(item) : null);
    setMessage(null);
  }, [toForm]);

  useEffect(() => {
    if (!list.items.some((i) => i._id === selected?._id)) select(list.items[0] || null);
  }, [list.items]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await api(`${endpoint}/${selected._id}`, {
        method: "PUT",
        body: JSON.stringify(toBody(form)),
      });
      setSelected(updated);
      setForm(toForm(updated));
      setMessage({ ok: true, text: "Alterações guardadas." });
      await list.reload();
      onSaved?.();
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  const lockReason = selected && locked?.(selected);

  return (
    <section className="ga-card">
      <h2>{title}</h2>
      <p className="ga-muted">{subtitle}</p>

      {list.loading && !list.items.length && <p className="ga-muted">A carregar…</p>}
      {list.error && <p className="ga-msg ga-error" role="alert">{list.error.message}</p>}
      {!list.loading && !list.error && !list.items.length && <p className="ga-muted">Sem registos.</p>}

      <ul className="ga-list">
        {list.items.map((item) => {
          const active = item._id === selected?._id;
          return (
            <li key={item._id}>
              <button type="button" className={active ? "ga-row ga-active" : "ga-row"} onClick={() => select(item)}>
                <span><strong>{label(item)}</strong><small>{detail(item)}</small></span>
                <em>{active ? "A editar" : "Editar →"}</em>
              </button>
            </li>
          );
        })}
      </ul>

      {(list.page > 0 || list.hasMore) && (
        <div className="ga-pager">
          <button type="button" disabled={list.page === 0} onClick={() => list.setPage(list.page - 1)}>← Anterior</button>
          <span>Página {list.page + 1}</span>
          <button type="button" disabled={!list.hasMore} onClick={() => list.setPage(list.page + 1)}>Seguinte →</button>
        </div>
      )}

      {form && (
        <form onSubmit={save}>
          <h3>Editar registo</h3>
          {lockReason && <p className="ga-msg ga-error">{lockReason}</p>}
          <fieldset disabled={saving || Boolean(lockReason)}>
            {fields.map(({ name, ...field }) => (
              <Field key={name} {...field} value={form[name]} onChange={(v) => setForm((f) => ({ ...f, [name]: v }))} />
            ))}
            <div className="ga-actions">
              <button type="submit" className="ga-primary">{saving ? "A guardar…" : "Guardar alterações"}</button>
              <button type="button" className="ga-link" onClick={() => select(selected)}>Cancelar</button>
            </div>
          </fieldset>
          {message && (
            <p className={message.ok ? "ga-msg" : "ga-msg ga-error"} role="status">{message.text}</p>
          )}
        </form>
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

  const loadAllRooms = useCallback(() => {
    api("/rooms?limit=100").then((r) => setAllRooms(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    loadAllRooms();
    api("/users/perfil")
      .then((r) => {
        const scope = r.data?.role?.scope;
        setRole(scope ? String(scope).toLowerCase() : null);
      })
      .catch(() => setRole(null));
  }, [loadAllRooms]);

  const isAdmin = role === "admin";
  const isGestor = role === "gestor";
  const isUser = role === "utilizador";
  const canManage = isAdmin || isGestor;

  const roomById = Object.fromEntries(allRooms.map((r) => [r._id, r]));
  const roomLabel = (r) => (r.number ? `Sala ${r.number} · ${r.name}` : r.name);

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
      <h1>Gestão administrativa</h1>
      <p className="ga-muted">Edite contas de utilizadores, salas do museu e pontos de interesse.</p>

      <div className="ga-grid">
        {isAdmin && (
          <EditCard
            title="Utilizadores" subtitle="Contas e permissões" endpoint="/users"
            list={users} toForm={userForm} toBody={userBody}
            label={(u) => u.username}
            detail={(u) => `${ROLES[u.role?.scope] || "Utilizador"}${u.status === "pending" ? " · Pendente" : ""}`}
            fields={[
              { name: "username", label: "Nome de utilizador", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              { name: "phoneNumber", label: "Telefone", type: "tel", required: true },
              { name: "scope", label: "Permissão", options: Object.entries(ROLES) },
              { name: "status", label: "Estado da conta", options: [["pending", "Pendente de aprovação"], ["active", "Ativa"]] },
              { name: "password", label: "Nova password (opcional)", type: "password", minLength: 4, autoComplete: "new-password" },
            ]}
          />
        )}

        <EditCard
          title="Salas" subtitle="Espaços do museu" endpoint="/rooms"
          list={rooms} toForm={roomForm} toBody={roomBody} onSaved={loadAllRooms}
          label={(r) => r.name}
          detail={(r) => (r.number ? `Sala ${r.number}` : "Sem número")}
          locked={() => isUser && "Só o Gestor ou o Administrador podem editar salas."}
          fields={[
            { name: "name", label: "Nome da sala", required: true },
            { name: "description", label: "Descrição", type: "textarea", required: true },
            { name: "available", label: "Estado", options: [["true", "Disponível"], ["false", "Indisponível"]] },
          ]}
        />

        <EditCard
          title="Pontos de interesse" subtitle="Conteúdos do guia" endpoint="/points"
          list={points} toForm={pointForm} toBody={pointBody}
          label={(p) => p.title}
          detail={(p) =>
            [roomById[p.room]?.number && `Sala ${roomById[p.room].number}`, p.category, !p.published && "Rascunho"]
              .filter(Boolean).join(" · ")
          }
          locked={(p) => isUser && p.published && "Este ponto está publicado. Só o Gestor ou o Administrador o podem alterar."}
          fields={[
            { name: "title", label: "Título", required: true },
            { name: "room", label: "Sala", required: true, options: allRooms.map((r) => [r._id, roomLabel(r)]) },
            { name: "category", label: "Categoria", required: true },
            { name: "published", label: "Estado", disabled: isUser, options: [["true", "Publicado"], ["false", "Rascunho"]] },
            { name: "description", label: "Descrição", type: "textarea", required: true },
            { name: "image", label: "Imagem (URL)" },
            { name: "gallery", label: "Galeria (um URL por linha)", type: "textarea" },
            { name: "videos", label: "Vídeos (um URL por linha)", type: "textarea" },
            { name: "documents", label: "Documentos PDF (Nome | URL, um por linha)", type: "textarea" },
          ]}
        />
      </div>
    </div>
  );
}