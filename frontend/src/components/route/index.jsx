import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';

export default function Percursos() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch('/routes?limit=50')
      .then((res) => {
        if (!res.ok) throw new Error('Erro ao carregar os percursos');
        return res.json();
      })
      .then((result) => setRoutes(result.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = routes.filter((route) =>
    `${route.name} ${route.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <h2 className={styles.title}>Explorar o museu</h2>
          <p className={styles.subtitle}>
            Percursos, objetos e histórias à sua espera.
          </p>

          {/* Search */}
          <div className={styles.searchBar}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Pesquisar percursos"
              className={styles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <Link to="/routes/new" className={styles.cardLink}>+ Criar o meu percurso</Link>

          {loading && <p>A carregar percursos...</p>}
          {error && <p>{error}</p>}
          {!loading && !error && filtered.length === 0 && (
            <p>Sem percursos disponíveis.</p>
          )}

          {/* Cards */}
          <div className={styles.cardsGrid}>
            {filtered.map((route) => (
              <div key={route._id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  {route.points[0]?.image && (
                    <img
                      src={route.points[0].image}
                      alt={route.name}
                      className={styles.cardImage}
                    />
                  )}
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{route.name}</h3>
                  <p className={styles.cardInfo}>
                    {route.points.length} pontos · {route.estimatedMinutes} min
                  </p>
                  <Link to={`/routes/${route._id}`} className={styles.cardLink}>
                    Ver percurso →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}