import { useContext, useEffect, useState } from "react";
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

    if (!res.ok) {
        throw new Error(data.message || "Erro no pedido");
    }

    return data;
}

// serve para criar (/admin/rooms/novo) e para editar (/admin/rooms/:roomId)
export default function RoomEdit() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { role } = useContext(UsersContext);
    const isNew = roomId === "novo";

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: "",
        available: true,
    });

    useEffect(() => {
        // uma sala nova não tem nada para carregar
        if (isNew) {
            setLoading(false);
            return;
        }

        api(`/rooms/${roomId}`)
            .then((room) => {
                setForm({
                    name: room.name || "",
                    description: room.description || "",
                    available: room.available ?? true,
                });
            })
            .catch((error) => {
                setMessage({ ok: false, text: error.message });
            })
            .finally(() => setLoading(false));
    }, [roomId, isNew]);

    async function save() {
        if (!form.name.trim() || !form.description.trim()) {
            setMessage({
                ok: false,
                text: "Preencha o nome e a descrição da sala.",
            });
            return;
        }

        setSaving(true);
        setMessage(null);

        try {
            // sala nova: POST /rooms | sala existente: PUT /rooms/:id
            await api(isNew ? "/rooms" : `/rooms/${roomId}`, {
                method: isNew ? "POST" : "PUT",
                body: JSON.stringify({
                    name: form.name.trim(),
                    description: form.description.trim(),
                    available: form.available,
                }),
            });

            if (isNew) {
                navigate("/admin/rooms");
                return;
            }

            setMessage({
                ok: true,
                text: "Alterações guardadas com sucesso.",
            });
        } catch (error) {
            setMessage({ ok: false, text: error.message });
        } finally {
            setSaving(false);
        }
    }

    async function remove() {
        if (!window.confirm("Remover esta sala?")) return;

        try {
            await api(`/rooms/${roomId}`, { method: "DELETE" });
            navigate("/admin/rooms");
        } catch (error) {
            setMessage({ ok: false, text: error.message });
        }
    }

    if (loading) {
        return <div style={{ padding: 40 }}>A carregar sala...</div>;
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
                        {isNew ? "Nova sala" : "Editar sala"}
                    </h1>
                    <p style={{ margin: 0, color: "#7a857f", fontSize: 13 }}>
                        {isNew
                            ? "Preencha as informações da nova sala."
                            : "Altere as informações da sala."}
                    </p>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                    <button
                        onClick={save}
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
                        {saving
                            ? "A guardar..."
                            : isNew
                                ? "Criar sala"
                                : "Guardar alterações"}
                    </button>

                    <button
                        onClick={() => navigate("/admin/rooms")}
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
                        Voltar às salas
                    </button>

                    {/* só o Administrador remove salas (a API também verifica) */}
                    {!isNew && role === "admin" && (
                        <button
                            type="button"
                            onClick={remove}
                            style={{
                                padding: "10px 18px",
                                borderRadius: 8,
                                border: "1px solid #b3261e",
                                background: "transparent",
                                color: "#b3261e",
                                fontWeight: 600,
                                fontSize: 13,
                                cursor: "pointer",
                            }}
                        >
                            Remover sala
                        </button>
                    )}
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

            <div style={{
                background: "#fffdf8",
                borderRadius: 12,
                padding: 24,
                maxWidth: 850,
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
            }}>
                <h2 style={{ margin: "0 0 20px", fontSize: 16 }}>
                    Informações da sala
                </h2>

                <label style={{ display: "block", marginBottom: 16 }}>
                    <span style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        marginBottom: 6,
                    }}>
                        Nome da sala
                    </span>

                    <input
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                        }
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 8,
                            border: "1px solid #e6e2d8",
                            background: "#f1efe8",
                            fontSize: 13,
                            boxSizing: "border-box",
                        }}
                    />
                </label>

                <label style={{ display: "block", marginBottom: 20 }}>
                    <span style={{
                        display: "block",
                        fontSize: 12,
                        fontWeight: 600,
                        marginBottom: 6,
                    }}>
                        Descrição
                    </span>

                    <textarea
                        rows={5}
                        value={form.description}
                        onChange={(e) =>
                            setForm({ ...form, description: e.target.value })
                        }
                        style={{
                            width: "100%",
                            padding: 12,
                            borderRadius: 8,
                            border: "1px solid #e6e2d8",
                            background: "#f1efe8",
                            fontSize: 13,
                            boxSizing: "border-box",
                            resize: "vertical",
                        }}
                    />
                </label>

                <label style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 13,
                    cursor: "pointer",
                }}>
                    <input
                        type="checkbox"
                        checked={form.available}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                available: e.target.checked,
                            })
                        }
                        style={{
                            width: 16,
                            height: 16,
                            accentColor: "#1f4d3a",
                        }}
                    />
                    Sala disponível
                </label>
            </div>
        </div>
    );
}