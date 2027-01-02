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
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", room: "", category: "", published: "", sort: "title" });
  const [page, setPage] = useState(1);
  const [info, setInfo] = useState({ total: 0, hasMore: false });

  // qualquer filtro novo volta à primeira página
  const changeFilter = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  useEffect(() => {
    api("/rooms?limit=100").then((r) => {
      const map = {};
      (r.data || []).forEach((room) => (map[room._id] = room));
      setRooms(map);
    });
  }, []);

  useEffect(() => {
    let active = true; // ignora respostas antigas
    const params = new URLSearchParams({ ...filters, page, limit: 10 });

    setLoading(true);
    api(`/points/backoffice?${params}`)
      .then((p) => {
        if (!active) return;
        setPoints(p.data || []);
        setInfo(p.pagination);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [filters, page]);

  return (
    <div className={styles.page}>
      <p className={styles.eyebrow}>ÁREA DE ADMINISTRAÇÃO</p>
      <h1 className={styles.pageTitle}>Pontos de interesse</h1>
      <p className={styles.subtitleSpaced}>
        Consulte os conteúdos do guia, a sala associada e o estado de publicação.
      </p>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <input type="search" name="search" placeholder="Pesquisar por título ou descrição" aria-label="Pesquisar" value={filters.search} onChange={changeFilter} className="form-control w-auto flex-grow-1" />
        <select name="room" aria-label="Sala" value={filters.room} onChange={changeFilter} className="form-select w-auto">
          <option value="">Todas as salas</option>
          {Object.values(rooms).map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
        </select>
        <input name="category" placeholder="Categoria" aria-label="Categoria" value={filters.category} onChange={changeFilter} className="form-control w-auto" />
        <select name="published" aria-label="Estado" value={filters.published} onChange={changeFilter} className="form-select w-auto">
          <option value="">Todos os estados</option>
          <option value="true">Publicado</option>
          <option value="false">Rascunho</option>
        </select>
        <select name="sort" aria-label="Ordenar" value={filters.sort} onChange={changeFilter} className="form-select w-auto">
          <option value="title">Título A-Z</option>
          <option value="-title">Título Z-A</option>
          <option value="category">Categoria</option>
          <option value="recent">Mais recentes</option>
        </select>
      </div>

      <div className={styles.cardCompact}>
        <h2 className={styles.tableSectionTitle}>
          Pontos de interesse registados ({info.total})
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
              {points.map((p) => {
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

        <div className="d-flex align-items-center gap-3 mt-3">
          <button type="button" className="btn btn-outline-secondary btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
          <span>Página {page}</span>
          <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!info.hasMore} onClick={() => setPage(page + 1)}>Seguinte</button>
        </div>
      </div>
    </div>
  );
}
