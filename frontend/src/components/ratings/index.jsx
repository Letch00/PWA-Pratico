import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSession } from '../../services/api/visit';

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

export default function Ratings() {
  const [ratings, setRatings] = useState([]);
  const [stats, setStats] = useState({ total: 0, average: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados do formulário de avaliação
  const [score, setScore] = useState(0);
  const [clarity, setClarity] = useState(0);
  const [message, setMessage] = useState('');

  const fetchRatingsData = useCallback(() => {
    setLoading(true);
    setError(null);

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

  useEffect(() => {
    fetchRatingsData();
  }, [fetchRatingsData]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!score || !clarity) {
      alert('Escolhe as duas classificações');
      return;
    }

    getSession()
      .then((session) =>
        apiFetch('/ratings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session,
            score,
            clarityRating: clarity,
            message,
          }),
        })
      )
      .then(async (res) => {
        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.message || 'Erro ao enviar a avaliação');
        }

        setScore(0);
        setClarity(0);
        setMessage('');
        alert('Avaliação enviada!');
        fetchRatingsData();
      })
      .catch((err) => alert(err.message));
  };

  const renderInteractiveStars = (value, setValue) => (
    <div className={styles.starsInteractive}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-label={`${star} estrelas`}
          className={`${styles.starBtn} ${star <= value ? styles.starFilled : styles.starEmpty}`}
          onClick={() => setValue(star)}
        >
          ★
        </button>
      ))}
    </div>
  );

  const fiveStars = ratings.filter((r) => r.score === 5).length;
  const averageFormatted =
    typeof stats.average === 'number'
      ? stats.average.toFixed(1)
      : stats.average || '0.0';

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>FEEDBACK</span>
          <h2 className={styles.pageTitle}>Satisfação</h2>
          <p className={styles.pageSubtitle}>
            Consulte o feedback dos visitantes e deixe a sua avaliação.
          </p>
        </div>

        {/* ===== FORMULÁRIO DE AVALIAÇÃO ===== */}
        <section className={styles.panel}>
          <h3 className={styles.panelTitle}>Avalia a tua visita</h3>
          <p className={styles.panelHint}>
            Só podes avaliar depois de concluíres um percurso.
          </p>

          <form onSubmit={handleSubmit} className={styles.ratingForm}>
            <div className={styles.ratingRow}>
              <span className={styles.ratingLabel}>Classificação global</span>
              {renderInteractiveStars(score, setScore)}
            </div>

            <div className={styles.ratingRow}>
              <span className={styles.ratingLabel}>Clareza dos conteúdos</span>
              {renderInteractiveStars(clarity, setClarity)}
            </div>

            <div className={styles.commentRow}>
              <input
                type="text"
                placeholder="Comentário (opcional)"
                className={styles.commentInput}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <button type="submit" className={styles.submitBtn}>
                Enviar avaliação
              </button>
            </div>
          </form>
        </section>

        {/* ===== ESTADOS ===== */}
        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar avaliações…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox}>
            <p>❌ {error}</p>
          </div>
        )}

        {/* ===== ESTATÍSTICAS ===== */}
        {!loading && !error && (
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Respostas</span>
              <span className={styles.statValue}>{stats.total}</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Média global</span>
              <span className={styles.statValue}>{averageFormatted} / 5</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>5 estrelas</span>
              <span className={styles.statValue}>{fiveStars}</span>
            </div>
          </div>
        )}

        {/* ===== RESPOSTAS ===== */}
        {!loading && !error && (
          <section className={styles.panel}>
            <h3 className={styles.panelTitle}>Respostas de satisfação</h3>

            {ratings.length === 0 ? (
              <p className={styles.emptyText}>Ainda não há avaliações.</p>
            ) : (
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
            )}
          </section>
        )}
      </main>
    </div>
  );
}