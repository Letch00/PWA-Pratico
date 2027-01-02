import FileUpload from "../../../FileUpload";
import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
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

  if (!res.ok) {
    throw new Error(data.message || "Erro no pedido");
  }

  return data;
}

const LAYOUTS = [
  { id: "image-featured", label: "Fotografia em destaque" },
  { id: "image-text", label: "Fotografia e texto" },
];

export default function PointOfInterestNew() {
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
    visible: {
      description: true,
      gallery: true,
      video: false,
      documents: true,
    },
  });

  useEffect(() => {
    api("/rooms?limit=100")
      .then((response) => setRooms(response.data || []))
      .catch((error) => setMessage({ ok: false, text: error.message }))
      .finally(() => setLoading(false));
  }, []);

  async function save(e) {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      !form.room
    ) {
      setMessage({
        ok: false,
        text: "Preencha todos os campos obrigatórios.",
      });
      return;
    }

    const body = {
      ...form,
      published: role === "utilizador" ? false : form.published,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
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

    setSaving(true);
    setMessage(null);

    try {
      await api("/points", {
        method: "POST",
        body: JSON.stringify(body),
      });

      navigate("/admin/points");
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className={styles.loading}>A carregar salas...</div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Novo ponto de interesse</h1>
          <p className={styles.subtitle}>
            Preencha as informações e configure a apresentação no guia.
          </p>
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            form="new-point-form"
            disabled={saving}
            className={styles.btnPrimary}
          >
            {saving ? "A guardar..." : "Criar ponto"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/points")}
            className={styles.btnSecondary}
          >
            Voltar
          </button>
        </div>
      </div>

      {message && (
        <p className={message.ok ? styles.messageSuccess : styles.messageError}>
          {message.text}
        </p>
      )}

      <form id="new-point-form" onSubmit={save}>
        <div className={styles.formGrid}>
          {/* COLUNA ESQUERDA */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Conteúdo da peça</h2>

            <label className={styles.field}>
              <span className={styles.label}>Nome da peça</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={styles.input}
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Texto de apresentação</span>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className={styles.textarea}
              />
            </label>

            <div className={styles.twoCols}>
              <label className={styles.fieldNoMargin}>
                <span className={styles.label}>Sala de exposição</span>
                <select
                  required
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  className={styles.input}
                >
                  <option value="">Selecionar sala</option>
                  {rooms.map((room) => (
                    <option key={room._id} value={room._id}>
                      {room.number ? `Sala ${room.number} · ` : ""}
                      {room.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.fieldNoMargin}>
                <span className={styles.label}>Tema</span>
                <input
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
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
                onChange={(e) =>
                  setForm({ ...form, documents: e.target.value })
                }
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
                Será guardado em rascunho (aguarda publicação por um Gestor ou Administrador).
              </p>
            )}
          </div>

          {/* COLUNA DIREITA */}
          <div className={styles.card}>
            <h2 className={styles.cardTitleSmallGap}>Exibiçãoxxxxxxxxxxxxx no guia</h2>

            <p className={styles.helperText}>Formato da apresentação</p>

            <div className={styles.layoutsList}>
              {LAYOUTS.map((layout) => (
                <button
                  type="button"
                  key={layout.id}
                  onClick={() => setForm({ ...form, layout: layout.id })}
                  className={
                    form.layout === layout.id
                      ? styles.layoutBtnActive
                      : styles.layoutBtn
                  }
                >
                  <div className={styles.layoutThumb} />
                  <span className={styles.layoutLabel}>{layout.label}</span>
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
                        visible: {
                          ...form.visible,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className={styles.checkbox}
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
