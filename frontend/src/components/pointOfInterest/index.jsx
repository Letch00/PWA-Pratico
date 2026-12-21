import React, { useEffect, useState, useCallback } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';

const ENDPOINT = '/points'; // ⚠️ confirma o path real no router.js do backend

export default function PointOfInterest() {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    published: 'true',
    category: '',
    search: '',
  });

  const fetchPoints = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (filters.published !== '') params.set('published', filters.published);
      if (filters.category) params.set('category', filters.category);

      const res = await apiFetch(`${ENDPOINT}?${params.toString()}`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      // Aceita array direto ou envelope { data: [...] }
      const list = Array.isArray(data) ? data : data.data || [];
      if (!Array.isArray(list)) throw new Error('Formato inválido');
      setPoints(list);
    } catch (err) {
      setError(err.message);
      setPoints([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPoints();
  }, [fetchPoints]);

  const visible = points.filter((p) => {
    if (!filters.search) return true;
    const q = filters.search.toLowerCase();
    return (
      (p.title || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  });

  const handleFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value }));

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>MUSEU</span>
          <h2 className={styles.pageTitle}>Pontos de interesse</h2>
          <p className={styles.pageSubtitle}>
            Explore os objetos e locais que contam a história da cidade.
          </p>
        </div>

        <div className={styles.filtersBar}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Estado</label>
            <select
              className={styles.filterInput}
              value={filters.published}
              onChange={(e) => handleFilter('published', e.target.value)}
            >
              <option value="">Todos</option>
              <option value="true">Publicados</option>
              <option value="false">Rascunhos</option>
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Categoria</label>
            <input
              className={styles.filterInput}
              type="text"
              placeholder="Ex.: Objeto, Fotografia…"
              value={filters.category}
              onChange={(e) => handleFilter('category', e.target.value)}
            />
          </div>

          <div className={styles.filterGroup} style={{ flex: 1 }}>
            <label className={styles.filterLabel}>Pesquisar</label>
            <input
              className={styles.filterInput}
              type="text"
              placeholder="Título, descrição…"
              value={filters.search}
              onChange={(e) => handleFilter('search', e.target.value)}
            />
          </div>

          <button className={styles.btnRefresh} onClick={fetchPoints}>
            Atualizar
          </button>
        </div>

        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar pontos de interesse…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox}>
            <p>❌ {error}</p>
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className={styles.stateBox}>
            <p>Nenhum ponto de interesse encontrado.</p>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <div className={styles.cardsGrid}>
            {visible.map((point) => (
              <article key={point._id || point.id} className={styles.card}>
                <div className={styles.cardImageWrap}>
                  {point.image ? (
                    <img
                      src={point.image}
                      alt={point.title}
                      className={styles.cardImage}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.classList.add(styles.noImage);
                      }}
                    />
                  ) : (
                    <div className={styles.noImagePlaceholder}>Sem imagem</div>
                  )}
                  <span
                    className={`${styles.badge} ${
                      point.published ? styles.badgePublished : styles.badgeDraft
                    }`}
                  >
                    {point.published ? 'Publicado' : 'Rascunho'}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <span className={styles.cardCategory}>{point.category}</span>
                  <h3 className={styles.cardTitle}>{point.title}</h3>
                  <p className={styles.cardDesc}>{point.description}</p>

                  <div className={styles.cardMeta}>
                    {point.room && (
                      <span className={styles.metaItem}>
                        🏛️ {point.room.name || point.room}
                      </span>
                    )}
                    {point.documents?.length > 0 && (
                      <span className={styles.metaItem}>
                        📄 {point.documents.length} doc.
                      </span>
                    )}
                    {point.videos?.length > 0 && (
                      <span className={styles.metaItem}>
                        🎬 {point.videos.length} vídeo(s)
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}