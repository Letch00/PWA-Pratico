import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import QrcodeReadRoute from '../qrCodeRead/route';

export default function Routes() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showQRCode, setShowQRCode] = useState(false);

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
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>MUSEU</span>
          <h2 className={styles.pageTitle}>Explorar o museu</h2>
          <p className={styles.pageSubtitle}>
            Percursos, objetos e histórias à sua espera.
          </p>
        </div>

        {/* ===== LEITOR QR ===== */}
        <div
          className={styles.filtersBar}
          style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}
        >
          <div>
            <h3 style={{ margin: 0 }}>Ler QR do percurso</h3>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: '#666' }}>
              Escaneia o código do percurso para o abrires.
            </p>
          </div>

          {showQRCode && <QrcodeReadRoute />}

          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setShowQRCode(!showQRCode)}
          >
            {showQRCode ? 'Fechar câmara' : 'Abrir câmara para ler QR'}
          </button>
        </div>

        {/* ===== FILTROS ===== */}
        <div className={styles.filtersBar}>
          <div className={styles.filterGroup} style={{ flex: 1 }}>
            <label className={styles.filterLabel}>Pesquisar</label>
            <input
              className={styles.filterInput}
              type="text"
              placeholder="Nome do percurso, descrição…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Link
            to="/routes/new"
            className={styles.pageButton}
            style={{ textDecoration: 'none' }}
          >
            + Criar o meu percurso
          </Link>
        </div>

        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar percursos…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox}>
            <p>❌ {error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className={styles.stateBox}>
            <p>Sem percursos disponíveis.</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className={styles.cardsGrid}>
            {filtered.map((route) => (
              <Link
                key={route._id}
                to={`/routes/${route._id}`}
                className={styles.card}
                style={{ textDecoration: 'none' }}
              >
                <div className={styles.cardImageWrap}>
                  {route.points?.[0]?.image ? (
                    <img
                      src={route.points[0].image}
                      alt={route.name}
                      className={styles.cardImage}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.classList.add(styles.noImage);
                      }}
                    />
                  ) : (
                    <div className={styles.noImagePlaceholder}>Sem imagem</div>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <span className={styles.cardCategory}>Percurso</span>
                  <h3 className={styles.cardTitle}>{route.name}</h3>
                  <p className={styles.cardDesc}>{route.description}</p>
                  <p className={styles.routeMeta}>
                    {route.points?.length ?? 0} pontos · {route.estimatedMinutes} min
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}