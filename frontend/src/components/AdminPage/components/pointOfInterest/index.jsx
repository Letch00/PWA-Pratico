import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
    <div className={styles.page}>
      <p className={styles.eyebrow}>ÁREA DE ADMINISTRAÇÃO</p>
      <h1 className={styles.pageTitle}>Pontos de interesse</h1>
      <p className={styles.subtitleSpaced}>
        Consulte os conteúdos do guia, a sala associada e o estado de publicação.
      </p>

      <div className={styles.searchBar}>
        <input
          type="search"
          placeholder="Pesquisar por título ou sala"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={styles.searchInput}
        />
        <button type="button" className={styles.btnPrimaryLarge}>
          Pesquisar
        </button>
      </div>

      <div className={styles.cardCompact}>
        <h2 className={styles.tableSectionTitle}>
          Pontos de interesse registadas ({filteredPoints.length})
        </h2>

        <Link
          to="/admin/points/new"
          className={`${styles.btnPrimaryLarge} ${styles.newBtnSpacing}`}
        >
          Novo ponto
        </Link>

        {loading ? (
          <p className={styles.mutedText}>A carregar…</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr className={styles.tableHeadRow}>
                <th className={styles.th}>Título</th>
                <th className={styles.th}>Sala e categoria</th>
                <th className={styles.th}>Estado</th>
                <th className={styles.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredPoints.map((p) => {
                const room = rooms[p.room];
                return (
                  <tr key={p._id} className={styles.tr}>
                    <td className={styles.tdTitle}>{p.title}</td>
                    <td className={styles.tdMuted}>
                      {room ? room.name : p.category}
                    </td>
                    <td className={styles.td}>
                      <span
                        className={
                          p.published ? styles.badgePublished : styles.badgeDraft
                        }
                      >
                        {p.published ? "Publicado" : "Rascunho"}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <Link
                        to={`/admin/pontos/${p._id}`}
                        className={styles.editLink}
                      >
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
