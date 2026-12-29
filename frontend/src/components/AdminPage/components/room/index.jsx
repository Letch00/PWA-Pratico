
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "/api";

async function api(path) {
    const res = await fetch(API_URL + path, {
        credentials: "include",
        headers: { "Content-Type": "application/json" },
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || "Erro no pedido");
    }

    return data;
}

export default function RoomAdmin() {
    const [rooms, setRooms] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        api("/rooms?limit=100")
            .then((response) => {
                setRooms(response.data || []);
            })
            .catch((error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const filteredRooms = rooms.filter((room) => {
        const query = search.toLowerCase();

        return (
            room.name?.toLowerCase().includes(query) ||
            room.description?.toLowerCase().includes(query)
        );
    });

    return (
        <div style={{
            padding: "32px 36px",
            background: "#f4f1ea",
            minHeight: "100vh",
            fontFamily: "system-ui, sans-serif"
        }}>
            <p style={{
                margin: "0 0 4px",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.08em",
                color: "#1f4d3a"
            }}>
                ÁREA DE ADMINISTRAÇÃO
            </p>

            <h1 style={{
                margin: "0 0 6px",
                fontSize: 32,
                color: "#1c2b23"
            }}>
                Salas
            </h1>

            <p style={{
                margin: "0 0 28px",
                color: "#7a857f",
                fontSize: 13
            }}>
                Consulta todas as salas existentes no museu.
            </p>

            <p style={{ marginBottom: 16 }}>
                <Link to="/admin/rooms/novo" style={{ color: "#1f4d3a", fontWeight: 600, textDecoration: "none" }}>
                    + Nova sala
                </Link>
            </p>

            <input
                type="search"
                placeholder="Pesquisar sala..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                    width: "100%", padding: "12px 14px", marginBottom: 20, borderRadius: 8, border: "1px solid #e6e2d8", background: "#fffdf8", fontSize: 13, boxSizing: "border-box"
                }}
            />

            <div style={{
                background: "#fffdf8",
                borderRadius: 12,
                padding: 22,
                boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
            }}>
                <h2 style={{
                    margin: "0 0 14px",
                    fontSize: 18
                }}>
                    Salas registadas ({filteredRooms.length})
                </h2>

                {loading ? (
                    <p>A carregar salas...</p>
                ) : error ? (
                    <p style={{ color: "#b3261e" }}>{error}</p>
                ) : (
                    <table style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: 13
                    }}>
                        <thead>
                            <tr style={{
                                background: "#f1efe8",
                                textAlign: "left"
                            }}>
                                <th style={{ padding: 12 }}>Nome</th>
                                <th style={{ padding: 12 }}>Descrição</th>
                                <th style={{ padding: 12 }}>Disponibilidade</th>
                                <th style={{ padding: 12 }}>Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredRooms.length > 0 ? (
                                filteredRooms.map((room) => (
                                    <tr
                                        key={room._id}
                                        style={{
                                            borderBottom: "1px solid #e6e2d8"
                                        }}
                                    >
                                        <td style={{
                                            padding: 12,
                                            fontWeight: 600
                                        }}>
                                            {room.name}
                                        </td>

                                        <td style={{
                                            padding: 12,
                                            color: "#7a857f"
                                        }}>
                                            {room.description}
                                        </td>

                                        <td style={{ padding: 12 }}>
                                            <span style={{
                                                padding: "4px 10px",
                                                borderRadius: 999,
                                                fontSize: 11,
                                                fontWeight: 600,
                                                background: room.available
                                                    ? "#dcebdc"
                                                    : "#f5e7c8",
                                                color: room.available
                                                    ? "#1f4d3a"
                                                    : "#8a6d1f"
                                            }}>
                                                {room.available
                                                    ? "Disponível"
                                                    : "Indisponível"}
                                            </span>
                                        </td>
                                        <td style={{ padding: 12 }}>
                                            <Link to={`/admin/rooms/${room._id}`} style={{ color: "#1f4d3a", fontWeight: 600, textDecoration: "none", }}>
                                                Editar
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="3"
                                        style={{
                                            padding: 20,
                                            textAlign: "center",
                                            color: "#7a857f"
                                        }}
                                    >
                                        Não existem salas para apresentar.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
