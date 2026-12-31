import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSessionCredentials } from '../../services/api/visit';

export default function RouteDetail() {
  const { routeId } = useParams();
  const [route, setRoute] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startMessage, setStartMessage] = useState('');

  useEffect(() => {
    setLoading(true);
    setError(null);

    apiFetch(`/routes/${routeId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Percurso não encontrado');
        return res.json();
      })
      .then((result) => setRoute(result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [routeId]);

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
    `${window.location.origin}/routes/${routeId}`
  )}`;

  const startRoute = () => {
    getSessionCredentials()
      .then(({ sessionId, token }) =>
        apiFetch(`/visits/${sessionId}/route`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-visitor-token': token,
          },
          body: JSON.stringify({ routeId }),
        })
      )
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) throw new Error(result.message);
        setStartMessage('Percurso iniciado! Agora marca os pontos como visitados.');
      })
      .catch((err) => setStartMessage(err.message));
  };

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar percurso…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox}>
            <p>❌ {error}</p>
            <Link to="/routes" className={styles.pageButton}>
              ← Voltar aos percursos
            </Link>
          </div>
        )}

        {!loading && route && (
          <>
            <div className={styles.topActions}>
              <Link to="/routes" className={styles.backButton}>
                ← Voltar aos percursos
              </Link>

              <button
                type="button"
                className={styles.visitButton}
                onClick={startRoute}
              >
                Começar este percurso
              </button>

              {startMessage && (
                <span className={styles.visitMessage}>{startMessage}</span>
              )}
            </div>

            <div className={styles.pageHeader}>
              <span className={styles.eyebrow}>PERCURSO</span>
              <h2 className={styles.pageTitle}>{route.name}</h2>
              <p className={styles.pageSubtitle}>{route.description}</p>
              <p className={styles.routeMeta}>
                {route.points?.length ?? 0} pontos · {route.estimatedMinutes} min
              </p>
            </div>

            <div className={styles.qrBlock}>
              <h3>Código QR do percurso</h3>
              <img
                src={qrUrl}
                alt="Código QR do percurso"
                width="150"
                height="150"
              />
              <p>
                <a href={qrUrl} target="_blank" rel="noreferrer">
                  Abrir o QR para guardar
                </a>
              </p>
            </div>

            {route.points?.length > 0 && (
              <>
                <div className={styles.sectionLabel}>Pontos do percurso</div>

                <div className={styles.cardsGrid}>
                  {route.points.map((point, index) => (
                    <Link
                      key={point._id}
                      to={`/pointsOfInterest/${point._id}`}
                      className={styles.card}
                      style={{ textDecoration: 'none' }}
                    >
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
                        <span className={styles.pointIndex}>{index + 1}</span>
                      </div>

                      <div className={styles.cardBody}>
                        <span className={styles.cardCategory}>
                          {point.category || 'Ponto de interesse'}
                        </span>
                        <h3 className={styles.cardTitle}>{point.title}</h3>
                        <p className={styles.cardDesc}>{point.description}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}