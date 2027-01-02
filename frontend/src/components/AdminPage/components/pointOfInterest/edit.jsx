import FileUpload from "../../../FileUpload";
import { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UsersContext } from "../../../../contexts/UsersProvider/UsersContext";
import styles from "./styles.module.scss";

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
    gallery: "",
    videos: "",
    documents: "",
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
          room: p.room?._id || p.room || "",
          published: Boolean(p.published),
          image: p.image || "",
          gallery: Array.isArray(p.gallery) ? p.gallery.join("\n") : "",
          videos: Array.isArray(p.videos) ? p.videos.join("\n") : "",
          documents: Array.isArray(p.documents)
            ? p.documents
              .map((doc) =>
                typeof doc === "string"
                  ? doc
                  : `${doc.name || ""} | ${doc.url || ""}`.trim()
              )
              .join("\n")
            : "",
          layout: p.layout || "image-featured",
          visible: p.visible || {
            description: true,
            gallery: true,
            video: false,
            documents: true,
          },
        });
      })
      .catch((e) => setMessage({ ok: false, text: e.message }))
      .finally(() => setLoading(false));
  }, [pointId]);

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const payload = {
        ...form,
        published: role === "utilizador" ? false : form.published,
        gallery: form.gallery
          .split("\n")
          .map((v) => v.trim())
          .filter(Boolean),
        videos: form.videos
          .split("\n")
          .map((v) => v.trim())
          .filter(Boolean),
        documents: form.documents
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [name, ...rest] = line.split("|").map((v) => v.trim());
            return {
              name,
              url: rest.join("|"),
            };
          }),
      };

      await api(`/points/${pointId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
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

  if (loading) return <div className={styles.loading}>A carregar…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Editar peça do acervo</h1>
          <p className={styles.subtitle}>
            Em edição · Reveja o conteúdo antes de publicar
          </p>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className={styles.btnPrimary}
          >
            {saving ? "A guardar…" : "Guardar alterações"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/points")}
            className={styles.btnPrimary}
          >
            Voltar aos pontos
          </button>

          {role === "admin" && (
            <button type="button" onClick={remove} className={styles.btnDanger}>
              Remover ponto
            </button>
          )}
        </div>
      </div>

      {message && (
        <p className={message.ok ? styles.messageSuccess : styles.messageError}>
          {message.text}
        </p>
      )}

      <div className={styles.formGrid}>
        {/* COLUNA ESQUERDA */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Conteúdo da peça</h2>

          <label className={styles.field}>
            <span className={styles.label}>Nome da peça</span>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={styles.input}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Texto de apresentação</span>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={styles.textareaLarge}
            />
          </label>

          <div className={styles.twoCols}>
            <label className={styles.fieldNoMargin}>
              <span className={styles.label}>Sala de exposição</span>
              <select
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className={styles.input}
              >
                <option value="">Selecionar sala</option>
                {rooms.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.fieldNoMargin}>
              <span className={styles.label}>Tema</span>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={styles.input}
              />
            </label>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>Imagem principal (URL)</span>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className={styles.input}
            />
          </label>
          <FileUpload label="Carregar imagem" onUpload={(url) => setForm((f) => ({ ...f, image: url }))} />
          <FileUpload label="Anexar PDF" accept="application/pdf" onUpload={(url, name) => setForm((f) => ({ ...f, documents: [f.documents, `${name.replaceAll("|", "-")}|${url}`].filter(Boolean).join("\n") }))} />

          <label className={styles.field}>
            <span className={styles.label}>Galeria (um URL por linha)</span>
            <textarea
              rows={3}
              value={form.gallery}
              onChange={(e) => setForm({ ...form, gallery: e.target.value })}
              className={styles.textarea}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Vídeos (um URL por linha)</span>
            <textarea
              rows={3}
              value={form.videos}
              onChange={(e) => setForm({ ...form, videos: e.target.value })}
              className={styles.textarea}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              Documentos PDF (Nome | URL, um por linha)
            </span>
            <textarea
              rows={3}
              value={form.documents}
              onChange={(e) => setForm({ ...form, documents: e.target.value })}
              className={styles.textarea}
            />
          </label>

          {role !== "utilizador" ? (
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({ ...form, published: e.target.checked })
                }
                className={styles.checkbox}
              />
              Publicado no guia
            </label>
          ) : (
            <p className={styles.draftNotice}>
              Guardado como rascunho. Apenas Gestores e Administradores podem publicar.
            </p>
          )}
        </div>

        {/* COLUNA DIREITA */}
        <div className={styles.card}>
          <h2 className={styles.cardTitleSmallGap}>Exibvvvição no guia</h2>
          <p className={styles.helperText}>Formato da apresentação</p>
          <div className={styles.layoutsList}>
            {LAYOUTS.map((l) => (
              <button
                type="button"
                key={l.id}
                onClick={() => setForm({ ...form, layout: l.id })}
                className={
                  form.layout === l.id
                    ? styles.layoutBtnActive
                    : styles.layoutBtn
                }
              >
                <div className={styles.layoutThumb} />
                <span className={styles.layoutLabel}>{l.label}</span>
              </button>
            ))}
          </div>

          <h3 className={styles.sectionSubtitle}>Conteúdos visíveis</h3>
          <div className={styles.visibilityList}>
            {[
              ["description", "Apresentação"],
              ["gallery", "Fotografias"],
              ["video", "Vídeo"],
              ["documents", "Ficha técnica"],
            ].map(([key, label]) => (
              <label key={key} className={styles.visibilityItem}>
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={form.visible[key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      visible: { ...form.visible, [key]: e.target.checked },
                    })
                  }
                  className={styles.checkbox}
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
