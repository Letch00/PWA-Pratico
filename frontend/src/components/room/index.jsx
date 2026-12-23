
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../sidebar";
import Header from "../Header";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import { apiFetch } from "../../services/api/config";
import styles from "./styles.module.scss";

async function getData(path) {
  const res = await apiFetch(path, {
    headers: { Accept: "application/json" }
  });

  if (!res.ok) throw new Error("Não foi possível carregar as salas.");

  const body = await res.json();
  return Array.isArray(body) ? body : body.data || [];
}

export default function Rooms() {
  const { role } = useContext(UsersContext);
  const canManage = role === "admin" || role === "gestor";

  const [rooms, setRooms] = useState([]);
  const [points, setPoints] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getData("/rooms?limit=100"),
      getData("/points?limit=100")
    ])
      .then(([roomList, pointList]) => {
        setRooms(roomList);
        setPoints(pointList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const query = search.toLowerCase();

  const visible = rooms
    .filter((room) => canManage || room.available !== false)
    .filter((room) =>
      `${room.name || ""} ${room.description || ""}`
        .toLowerCase()
        .includes(query)
    );

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>MUSEU</span>
          <h2 className={styles.pageTitle}>Salas</h2>
          <p className={styles.pageSubtitle}>
            Descubra as salas do museu e o que pode ver em cada uma.
          </p>
        </div>

        <div className={styles.filtersBar}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Pesquisar</label>
            <input
              className={styles.filterInput}
              type="text"
              placeholder="Nome, descrição…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar salas…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox}>
            <p>❌ {error}</p>
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className={styles.stateBox}>
            <p>Nenhuma sala encontrada.</p>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <div className={styles.cardsGrid}>
            {visible.map((room) => {
    const roomPoints = points.filter(
        (point) => point.room === room._id
    );

    return (
        <Link
            key={room._id}
            to={`/rooms/${room._id}`}
            className={styles.card}
        >
            <div className={styles.cardImageWrap}>
                {room.image ? (
                    <img
                        src={room.image}
                        alt={room.name}
                        className={styles.cardImage}
                    />
                ) : (
                    <div className={styles.noImagePlaceholder}>
                        Sem imagem
                    </div>
                )}
            </div>

            <div className={styles.cardBody}>
                {room.available === false && (
                    <span className={styles.cardCategory}>
                        Indisponível
                    </span>
                )}

                <h3 className={styles.cardTitle}>{room.name}</h3>

                <p className={styles.cardDesc}>
                    {room.description}
                </p>

                <div className={styles.cardMeta}>
                    <span className={styles.metaItem}>
                        {roomPoints.length} pontos de interesse
                    </span>
                </div>
            </div>
        </Link>
    );
})}
          </div>
        )}
      </main>
    </div>
  );
}
