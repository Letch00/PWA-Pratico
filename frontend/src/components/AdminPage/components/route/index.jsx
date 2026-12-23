import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";

export default function RouteAdmin() {
  const [routes, setRoutes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/routes/backoffice?limit=100")
      .then((response) => setRoutes(response.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredRoutes = routes.filter((route) =>
    `${route.name} ${route.description}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Percursos</h1>
      <p className="ga-muted">Consulte os percursos do museu e o estado de publicação.</p>

      <input
        type="search"
        placeholder="Pesquisar percurso..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", padding: "12px 14px", marginBottom: 20, borderRadius: 8, border: "1px solid #e6e2d8", background: "#fffdf8", fontSize: 13, boxSizing: "border-box" }}
      />

      <div className="ga-card">
        <h2>Percursos registados ({filteredRoutes.length})</h2>

        <p style={{ margin: "14px 0" }}>
          <Link to="/admin/percursos/novo" className="ga-primary" style={{ textDecoration: "none", display: "inline-block" }}>
            Novo percurso
          </Link>
        </p>

        {loading && <p className="ga-muted">A carregar percursos...</p>}
        {error && <p className="ga-msg ga-error">{error}</p>}

        {!loading && !error && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f1efe8", textAlign: "left" }}>
                <th style={{ padding: 12 }}>Nome</th>
                <th style={{ padding: 12 }}>Pontos</th>
                <th style={{ padding: 12 }}>Duração</th>
                <th style={{ padding: 12 }}>Estado</th>
                <th style={{ padding: 12 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoutes.length > 0 ? (
                filteredRoutes.map((route) => (
                  <tr key={route._id} style={{ borderBottom: "1px solid #e6e2d8" }}>
                    <td style={{ padding: 12, fontWeight: 600 }}>{route.name}</td>
                    <td style={{ padding: 12 }}>{route.points.length}</td>
                    <td style={{ padding: 12 }}>{route.estimatedMinutes} min</td>
                    <td style={{ padding: 12 }}>
                      <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: route.published ? "#dcebdc" : "#f5e7c8", color: route.published ? "#1f4d3a" : "#8a6d1f" }}>
                        {route.published ? "Publicado" : "Rascunho"}
                      </span>
                    </td>
                    <td style={{ padding: 12 }}>
                      <Link to={`/admin/percursos/${route._id}`} style={{ color: "#1f4d3a", fontWeight: 600, textDecoration: "none" }}>
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: 20, textAlign: "center", color: "#7a857f" }}>
                    Não existem percursos para apresentar.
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