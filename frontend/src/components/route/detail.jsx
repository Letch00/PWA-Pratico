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
  const [startMessage, setStartMessage] = useState('');

  useEffect(() => {
    apiFetch(`/routes/${routeId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Percurso não encontrado');
        return res.json();
      })
      .then((result) => setRoute(result))
      .catch((err) => setError(err.message));
  }, [routeId]);

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
    `${window.location.origin}/routes/${routeId}`
  )}`;


  const startRoute = () => {
    getSessionCredentials()
      .then(({ sessionId, token }) =>
        apiFetch(`/visits/${sessionId}/route`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-visitor-token': token },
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
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <Link to="/routes" className={styles.cardLink}>
            ← Voltar aos percursos
          </Link>

          {error && <p>{error}</p>}
          {!error && !route && <p>A carregar percurso...</p>}

          {route && (
            <>
              <h2 className={styles.title}>{route.name}</h2>
              <p className={styles.subtitle}>{route.description}</p>
              <p className={styles.cardInfo}>
                {route.points.length} pontos · {route.estimatedMinutes} min
              </p>

              <p>
                <button type="button" className={styles.cardLink} onClick={startRoute}>
                  Começar este percurso
                </button>{' '}
                {startMessage}
              </p>

              <div style={{ margin: '16px 0' }}>
                <h3 className={styles.cardTitle}>Código QR do percurso</h3>
                <img src={qrUrl} alt="Código QR do percurso" width="150" height="150" />
                <p>
                  <a href={qrUrl} target="_blank" rel="noreferrer" className={styles.cardLink}>
                    Abrir o QR para guardar
                  </a>
                </p>
              </div>

              <div className={styles.cardsGrid}>
                {route.points.map((point, index) => (
                  <div key={point._id} className={styles.card}>
                    <div className={styles.imageWrapper}>
                      {point.image && (
                        <img src={point.image} alt={point.title} className={styles.cardImage} />
                      )}
                    </div>
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>
                        {index + 1}. {point.title}
                      </h3>
                      <p className={styles.cardInfo}>{point.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}