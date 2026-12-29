import { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UsersContext } from "../../../../contexts/UsersProvider/UsersContext";

const API_URL = "/api";

async function api(path, options = {}) {
  const res = await fetch(API_URL + path, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Erro no pedido");
  return data;
}

const LAYOUTS = [
  { id: "image-featured", label: "Fotografia em destaque" },
  { id: "image-text", label: "Fotografia e texto" },
];

export default function PointOfInterestEdit() {
  const { pointId } = useParams();
  const navigate = useNavigate();
  const { role } = useContext(UsersContext);

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    room: "",
    published: false,
    image: "",
    gallery: [],
    videos: [],
    documents: [],
    layout: "image-featured",
    visible: { description: true, gallery: true, video: false, documents: true },
  });

  useEffect(() => {
    Promise.all([
      api(`/points/backoffice/${pointId}`),
      api("/rooms?limit=100"),
    ])
      .then(([p, r]) => {
        setRooms(r.data || []);
        setForm({
          title: p.title || "",
          description: p.description || "",
          category: p.category || "",
          // o backend devolve a sala preenchida (objeto); o formulário guarda só o id
          room: p.room?._id || p.room || "",
          published: Boolean(p.published),
          image: p.image || "",
          gallery: p.gallery || [],
          videos: p.videos || [],
          documents: p.documents || [],
          layout: p.layout || "image-featured",
          visible: p.visible || { description: true, gallery: true, video: false, documents: true },
        });
      })
      .catch((e) => setMessage({ ok: false, text: e.message }))
      .finally(() => setLoading(false));
  }, [pointId]);

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      await api(`/points/${pointId}`, {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setMessage({ ok: true, text: "Alterações guardadas." });
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm("Remover este ponto de interesse?")) return;

    try {
      await api(`/points/${pointId}`, { method: "DELETE" });
      navigate("/admin/points");
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    }
  }

  if (loading) return <div style={{ padding: 40 }}>A carregar…</div>;

  return (
    <div style={{ padding: "32px 36px", background: "#f4f1ea", minHeight: "100vh", color: "#1c2b23", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 28 }}>Editar peça do acervo</h1>
          <p style={{ margin: 0, color: "#7a857f", fontSize: 13 }}>Em edição · Reveja o conteúdo antes de publicar</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={save} disabled={saving} style={{ padding: "10px 18px", borderRadius: 8, border: 0, background: "#1f4d3a", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer", opacity: saving ? 0.6 : 1 }}>
            {saving ? "A guardar…" : "Guardar alterações"}
          </button>
          <button onClick={() => navigate("/admin/points")} style={{ padding: "10px 18px", borderRadius: 8, border: 0, background: "#1f4d3a", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
            Voltar aos pontos
          </button>

          {/* só o Administrador remove pontos (a API também verifica) */}
          {role === "admin" && (
            <button onClick={remove} style={{ padding: "10px 18px", borderRadius: 8, border: "1px solid #b3261e", background: "transparent", color: "#b3261e", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              Remover ponto
            </button>
          )}
        </div>
      </div>

      {message && (
        <p style={{ color: message.ok ? "#1f4d3a" : "#b3261e", fontSize: 13, marginBottom: 16 }}>{message.text}</p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20, alignItems: "start" }}>
        {/* COLUNA ESQUERDA */}
        <div style={{ background: "#fffdf8", borderRadius: 12, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16 }}>Conteúdo da peça</h2>

          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Nome da peça</span>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid transparent", background: "#f1efe8", fontSize: 13, boxSizing: "border-box" }} />
          </label>

          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Texto de apresentação</span>
            <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ width: "100%", padding: "14px", borderRadius: 8, border: "1px solid transparent", background: "#fffdf8", fontSize: 18, lineHeight: 1.3, boxSizing: "border-box", resize: "vertical" }} />
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <label style={{ display: "block" }}>
              <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Sala de exposição</span>
              <select value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid transparent", background: "#f1efe8", fontSize: 13 }}>
                <option value="">Selecionar sala</option>
                {rooms.map((r) => (
                  <option key={r._id} value={r._id}>{r.name}</option>
                ))}
              </select>
            </label>

            <label style={{ display: "block" }}>
              <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Tema</span>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid transparent", background: "#f1efe8", fontSize: 13, boxSizing: "border-box" }} />
            </label>
          </div>

          <label style={{ display: "block", marginBottom: 14 }}>
            <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Imagem principal (URL)</span>
            <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid transparent", background: "#f1efe8", fontSize: 13, boxSizing: "border-box" }} />
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} style={{ width: 16, height: 16, accentColor: "#1f4d3a" }} />
            Publicado no guia
          </label>
        </div>

        {/* COLUNA DIREITA */}
        <div style={{ background: "#fffdf8", borderRadius: 12, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Exibição no guia</h2>
          <p style={{ margin: "0 0 8px", fontSize: 12, color: "#7a857f" }}>Formato da apresentação</p>
          <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            {LAYOUTS.map((l) => (
              <button key={l.id} onClick={() => setForm({ ...form, layout: l.id })} style={{ flex: 1, padding: 8, borderRadius: 8, border: form.layout === l.id ? "2px solid #1f4d3a" : "1px solid #e6e2d8", background: form.layout === l.id ? "#dcebdc" : "#f1efe8", cursor: "pointer", textAlign: "left" }}>
                <div style={{ height: 54, borderRadius: 4, background: "#c9d8c9", marginBottom: 6 }} />
                <span style={{ fontSize: 10, color: "#1c2b23" }}>{l.label}</span>
              </button>
            ))}
          </div>

          <h3 style={{ margin: "0 0 10px", fontSize: 14 }}>Conteúdos visíveis</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
            {[["description", "Apresentação"], ["gallery", "Fotografias"], ["video", "Vídeo"], ["documents", "Ficha técnica"]].map(([key, label]) => (
              <label key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
                <span>{label}</span>
                <input type="checkbox" checked={form.visible[key]} onChange={(e) => setForm({ ...form, visible: { ...form.visible, [key]: e.target.checked } })} style={{ width: 16, height: 16, accentColor: "#1f4d3a" }} />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}