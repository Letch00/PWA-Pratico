import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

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

export default function PointOfInterestAdmin() {
  const [points, setPoints] = useState([]);
  const [rooms, setRooms] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api("/points/backoffice?limit=100"),
      api("/rooms?limit=100"),
    ])
      .then(([p, r]) => {
        setPoints(p.data || []);
        const map = {};
        (r.data || []).forEach((room) => (map[room._id] = room));
        setRooms(map);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredPoints = points.filter((p) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ padding: "32px 36px", background: "#f4f1ea", minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
      <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#1f4d3a" }}>
        ÁREA DE ADMINISTRAÇÃO
      </p>
      <h1 style={{ margin: "0 0 6px", fontSize: 32, color: "#1c2b23" }}>Pontos de interesse</h1>
      <p style={{ margin: "0 0 28px", color: "#7a857f", fontSize: 13 }}>
        Consulte os conteúdos do guia, a sala associada e o estado de publicação.
      </p>

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input
          type="search"
          placeholder="Pesquisar por título ou sala"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, padding: "12px 14px", borderRadius: 8, border: "1px solid #e6e2d8", background: "#fffdf8", fontSize: 13 }}
        />
        <button style={{ padding: "12px 20px", borderRadius: 8, border: 0, background: "#1f4d3a", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
          Pesquisar
        </button>
      </div>

      <div style={{ background: "#fffdf8", borderRadius: 12, padding: 22, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
        <h2 style={{ margin: "0 0 14px", fontSize: 18 }}> Pontos de interesse registadas ({filteredPoints.length})</h2>
        
          <Link to="/admin/points/new" style={{ display: "inline-block", marginBottom: 20, padding: "12px 20px", borderRadius: 8, background: "#1f4d3a", color: "#fff", fontWeight: 600, fontSize: 13, textDecoration: "none" }}>
            Novo ponto
          </Link>
        
        {loading ? (
          <p style={{ color: "#7a857f" }}>A carregar…</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f1efe8", textAlign: "left" }}>
                <th style={{ padding: "10px 12px" }}>Título</th>
                <th style={{ padding: "10px 12px" }}>Sala e categoria</th>
                <th style={{ padding: "10px 12px" }}>Estado</th>
                <th style={{ padding: "10px 12px" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredPoints.map((p) => {
                const room = rooms[p.room];
                return (
                  <tr key={p._id} style={{ borderBottom: "1px solid #e6e2d8" }}>
                    <td style={{ padding: "12px", fontWeight: 600 }}>{p.title}</td>
                    <td style={{ padding: "12px", color: "#7a857f" }}>
                      {room ? `Sala ${room.number} · ${room.name}` : p.category}
                    </td>
                    <td style={{ padding: "12px" }}>
                      <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: p.published ? "#dcebdc" : "#f5e7c8", color: p.published ? "#1f4d3a" : "#8a6d1f" }}>
                        {p.published ? "Publicado" : "Rascunho"}
                      </span>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <Link to={`/admin/pontos/${p._id}`} style={{ color: "#1f4d3a", fontWeight: 600, textDecoration: "none" }}>
                        Editar
                      </Link>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}