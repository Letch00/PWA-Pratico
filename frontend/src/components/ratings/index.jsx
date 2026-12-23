import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';

// ---------- COMPONENTE DE ESTRELAS ----------
function Stars({ rating }) {
  return (
    <span className={styles.stars} aria-label={`${rating} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? styles.starFilled : styles.starEmpty}>
          ★
        </span>
      ))}
    </span>
  );
}

// ---------- PÁGINA ----------
export default function SatisfactionPage() {
  const [ratings, setRatings] = useState([]);
  const [stats, setStats] = useState({ total: 0, average: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      apiFetch('/ratings?limit=100').then((res) => {
        if (!res.ok) throw new Error('Erro ao carregar as avaliações');
        return res.json();
      }),
      apiFetch('/ratings/average').then((res) => {
        if (!res.ok) throw new Error('Erro ao carregar a média');
        return res.json();
      }),
    ])
      .then(([list, average]) => {
        setRatings(list.data);
        setStats(average);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const fiveStars = ratings.filter((r) => r.score === 5).length;
  const lowScores = ratings.filter((r) => r.score <= 3).length;

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>Satisfação</h2>
          <p className={styles.pageSubtitle}>Consulte o feedback dos visitantes.</p>
        </div>

        {loading && <p>A carregar avaliações...</p>}
        {error && <p>{error}</p>}

        {/* Cartões de estatísticas */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Respostas</span>
            <span className={styles.statValue}>{stats.total}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Média global</span>
            <span className={styles.statValue}>{stats.average} / 5</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>5 estrelas</span>
            <span className={styles.statValue}>{fiveStars}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>3 estrelas ou menos</span>
            <span className={styles.statValue}>{lowScores}</span>
          </div>
        </div>

        {/* Respostas de satisfação */}
        <section className={styles.panel}>
          <h3 className={styles.panelTitle}>Respostas de satisfação</h3>
          {!loading && !error && ratings.length === 0 && <p>Ainda não há avaliações.</p>}
          <ul className={styles.feedbackList}>
            {ratings.map((item) => (
              <li key={item._id} className={styles.feedbackRow}>
                <div className={styles.feedbackLeft}>
                  <span className={styles.feedbackDate}>
                    {new Date(item.createdAt).toLocaleDateString('pt-PT')}
                  </span>
                  <span className={styles.feedbackDot}>·</span>
                  <Stars rating={item.score} />
                </div>
                <div className={styles.feedbackComment}>{item.message}</div>
                <div className={styles.feedbackSession}>{item.username}</div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}