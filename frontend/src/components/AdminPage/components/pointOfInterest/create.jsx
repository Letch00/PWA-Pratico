
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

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
            .catch((error) =>
                setMessage({ ok: false, text: error.message })
            )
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
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category.trim(),
            gallery: form.gallery.split("\n").map((v) => v.trim()).filter(Boolean),
            videos: form.videos.split("\n").map((v) => v.trim()).filter(Boolean),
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
        return <div style={{ padding: 40 }}>A carregar salas...</div>;
    }

    return (
        <div style={{
            padding: "32px 36px",
            background: "#f4f1ea",
            minHeight: "100vh",
            color: "#1c2b23",
            fontFamily: "system-ui, sans-serif",
        }}>
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 24,
            }}>
                <div>
                    <h1 style={{ margin: "0 0 4px", fontSize: 28 }}>
                        Novo ponto de interesse
                    </h1>
                    <p style={{ margin: 0, color: "#7a857f", fontSize: 13 }}>
                        Preencha as informações e configure a apresentação no guia.
                    </p>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                    <button
                        type="submit"
                        form="new-point-form"
                        disabled={saving}
                        style={{
                            padding: "10px 18px",
                            borderRadius: 8,
                            border: 0,
                            background: "#1f4d3a",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: "pointer",
                            opacity: saving ? 0.6 : 1,
                        }}
                    >
                        {saving ? "A guardar..." : "Criar ponto"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/points")}
                        style={{
                            padding: "10px 18px",
                            borderRadius: 8,
                            border: 0,
                            background: "#e6e2d8",
                            color: "#1c2b23",
                            fontWeight: 600,
                            fontSize: 13,
                            cursor: "pointer",
                        }}
                    >
                        Voltar
                    </button>
                </div>
            </div>

            {message && (
                <p style={{
                    color: message.ok ? "#1f4d3a" : "#b3261e",
                    fontSize: 13,
                    marginBottom: 16,
                }}>
                    {message.text}
                </p>
            )}

            <form id="new-point-form" onSubmit={save}>
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1.6fr 1fr",
                    gap: 20,
                    alignItems: "start",
                }}>
                    {/* COLUNA ESQUERDA */}
                    <div style={{
                        background: "#fffdf8",
                        borderRadius: 12,
                        padding: 24,
                        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                    }}>
                        <h2 style={{ margin: "0 0 16px", fontSize: 16 }}>
                            Conteúdo da peça
                        </h2>

                        <label style={{ display: "block", marginBottom: 14 }}>
                            <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                Nome da peça
                            </span>
                            <input
                                required
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                style={inputStyle}
                            />
                        </label>

                        <label style={{ display: "block", marginBottom: 14 }}>
                            <span style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                                Texto de apresentação
                            </span>
                            <textarea
                                required
                                rows={4}
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                style={textareaStyle}
                            />
                        </label>

                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 14,
                            marginBottom: 14,
                        }}>
                            <label>
                                <span style={labelStyle}>Sala de exposição</span>
                                <select
                                    required
                                    value={form.room}
                                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                                    style={inputStyle}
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

                            <label>
                                <span style={labelStyle}>Tema</span>
                                <input
                                    required
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    style={inputStyle}
                                />
                            </label>
                        </div>

                        <label style={{ display: "block", marginBottom: 14 }}>
                            <span style={labelStyle}>Imagem principal (URL)</span>
                            <input
                                value={form.image}
                                onChange={(e) => setForm({ ...form, image: e.target.value })}
                                style={inputStyle}
                            />
                        </label>

                        <label style={{ display: "block", marginBottom: 14 }}>
                            <span style={labelStyle}>Galeria (um URL por linha)</span>
                            <textarea
                                rows={3}
                                value={form.gallery}
                                onChange={(e) => setForm({ ...form, gallery: e.target.value })}
                                style={textareaStyle}
                            />
                        </label>

                        <label style={{ display: "block", marginBottom: 14 }}>
                            <span style={labelStyle}>Vídeos (um URL por linha)</span>
                            <textarea
                                rows={3}
                                value={form.videos}
                                onChange={(e) => setForm({ ...form, videos: e.target.value })}
                                style={textareaStyle}
                            />
                        </label>

                        <label style={{ display: "block", marginBottom: 14 }}>
                            <span style={labelStyle}>Documentos PDF (Nome | URL, um por linha)</span>
                            <textarea
                                rows={3}
                                value={form.documents}
                                onChange={(e) => setForm({ ...form, documents: e.target.value })}
                                style={textareaStyle}
                            />
                        </label>

                        <label style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: 13,
                        }}>
                            <input
                                type="checkbox"
                                checked={form.published}
                                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                                style={{ width: 16, height: 16, accentColor: "#1f4d3a" }}
                            />
                            Publicado no guia
                        </label>
                    </div>

                    {/* COLUNA DIREITA */}
                    <div style={{
                        background: "#fffdf8",
                        borderRadius: 12,
                        padding: 24,
                        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                    }}>
                        <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>
                            Exibição no guia
                        </h2>

                        <p style={{ margin: "0 0 8px", fontSize: 12, color: "#7a857f" }}>
                            Formato da apresentação
                        </p>

                        <div style={{
                            display: "flex",
                            gap: 10,
                            marginBottom: 20,
                        }}>
                            {LAYOUTS.map((layout) => (
                                <button
                                    type="button"
                                    key={layout.id}
                                    onClick={() => setForm({ ...form, layout: layout.id })}
                                    style={{
                                        flex: 1,
                                        padding: 8,
                                        borderRadius: 8,
                                        border: form.layout === layout.id
                                            ? "2px solid #1f4d3a"
                                            : "1px solid #e6e2d8",
                                        background: form.layout === layout.id
                                            ? "#dcebdc"
                                            : "#f1efe8",
                                        cursor: "pointer",
                                        textAlign: "left",
                                    }}
                                >
                                    <div style={{
                                        height: 54,
                                        borderRadius: 4,
                                        background: "#c9d8c9",
                                        marginBottom: 6,
                                    }} />
                                    <span style={{ fontSize: 10, color: "#1c2b23" }}>
                                        {layout.label}
                                    </span>
                                </button>
                            ))}
                        </div>

                        <h3 style={{ margin: "0 0 10px", fontSize: 14 }}>
                            Conteúdos visíveis
                        </h3>

                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                            fontSize: 13,
                        }}>
                            {[
                                ["description", "Apresentação"],
                                ["gallery", "Fotografias"],
                                ["video", "Vídeo"],
                                ["documents", "Ficha técnica"],
                            ].map(([key, label]) => (
                                <label
                                    key={key}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        cursor: "pointer",
                                    }}
                                >
                                    <span>{label}</span>
                                    <input
                                        type="checkbox"
                                        checked={form.visible[key]}
                                        onChange={(e) => setForm({
                                            ...form,
                                            visible: {
                                                ...form.visible,
                                                [key]: e.target.checked,
                                            },
                                        })}
                                        style={{ width: 16, height: 16, accentColor: "#1f4d3a" }}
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

const labelStyle = {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 4,
};

const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid transparent",
    background: "#f1efe8",
    fontSize: 13,
    boxSizing: "border-box",
};

const textareaStyle = {
    width: "100%",
    padding: 14,
    borderRadius: 8,
    border: "1px solid transparent",
    background: "#fffdf8",
    fontSize: 13,
    lineHeight: 1.4,
    boxSizing: "border-box",
    resize: "vertical",
};
