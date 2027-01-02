import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getSession } from '../../services/api/visit';

export default function HomePage() {
  const [museum, setMuseum] = useState(null);
  const [point, setPoint] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // cria a sessão de visitante (sem conta) e só depois abre os percursos
  const startVisit = async () => {
    try {
      await getSession();
      navigate('/routes');
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    Promise.all([
      fetch('/api/museum').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/points?published=true&limit=1').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/routes?published=true&limit=1').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([museumData, pointsData, routesData]) => {
        setMuseum(museumData);

        const points = Array.isArray(pointsData)
          ? pointsData
          : pointsData?.points || pointsData?.data || [];
        const routes = Array.isArray(routesData)
          ? routesData
          : routesData?.routes || routesData?.data || [];

        setPoint(points[0] || null);
        setRoute(routes[0] || null);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>MUSEU</span>
          <h2 className={styles.pageTitle}>
            Bem-vindo à {museum?.name || 'Casa da Memória'}
          </h2>
          <p className={styles.pageSubtitle}>
            {museum?.description || 'Explore a história da cidade, ao seu ritmo.'}
          </p>
        </div>

        {/* HERO */}
        <div
          className={styles.heroBanner}
          style={
            museum?.image && museum.image !== 'image'
              ? {
                  backgroundImage: `linear-gradient(rgba(31, 45, 39, 0.75), rgba(31, 45, 39, 0.85)), url(${museum.image})`,
                }
              : undefined
          }
        >
          <span className={styles.heroBadge}>Visita interativa</span>
          <h3 className={styles.heroTitle}>Uma viagem pela memória da cidade</h3>
          <p className={styles.heroDesc}>
            Histórias, objetos e pessoas que nos ligam.
          </p>
          <button type="button" onClick={startVisit} className={styles.btnStart}>
            Começar visita →
          </button>
        </div>

        {/* INFO */}
        {!loading && museum && (
          <div className={styles.infoGrid}>
            <div className={styles.infoCard}>
              <span className={styles.infoLabel}>Horário</span>
              <p className={styles.infoValue}>{museum.hourAvailable || '—'}</p>
            </div>
            <div className={styles.infoCard}>
              <span className={styles.infoLabel}>Contactos</span>
              <p className={styles.infoValue}>{museum.contacts?.email || '—'}</p>
              <p className={styles.infoValue}>{museum.contacts?.phone || '—'}</p>
            </div>
          </div>
        )}

        {/* DESTAQUES: 1 ponto + 1 percurso */}
        {!loading && (point || route) && (
          <>
            <div className={styles.sectionLabel}>Em destaque</div>
            <div className={styles.highlightGrid}>
              {point && (
                <Link
                  to={`/pointsOfInterest/${point._id}`}
                  className={styles.highlightCard}
                >
                  <div
                    className={styles.highlightImage}
                    style={
                      point.image
                        ? { backgroundImage: `url(${point.image})` }
                        : undefined
                    }
                  />
                  <div className={styles.highlightBody}>
                    <span className={styles.cardCategory}>
                      {point.category || 'Ponto de interesse'}
                    </span>
                    <h3 className={styles.cardTitle}>{point.title}</h3>
                    <p className={styles.cardDesc}>
                      {point.description?.slice(0, 110) || 'Sem descrição.'}
                      {point.description?.length > 110 ? '…' : ''}
                    </p>
                    <span className={styles.highlightLink}>Ver ponto →</span>
                  </div>
                </Link>
              )}

              {route && (
                <Link to={`/routes/${route._id}`} className={styles.highlightCard}>
                  <div className={styles.highlightImageRoute}>
                    <span className={styles.routeBadge}>Percurso</span>
                    {route.estimatedMinutes ? (
                      <span className={styles.routeTime}>
                        ~{route.estimatedMinutes} min
                      </span>
                    ) : null}
                  </div>
                  <div className={styles.highlightBody}>
                    <span className={styles.cardCategory}>Itinerário</span>
                    <h3 className={styles.cardTitle}>{route.name}</h3>
                    <p className={styles.cardDesc}>
                      {route.description?.slice(0, 110) || 'Sem descrição.'}
                      {route.description?.length > 110 ? '…' : ''}
                    </p>
                    <span className={styles.highlightLink}>Ver percurso →</span>
                  </div>
                </Link>
              )}
            </div>
          </>
        )}

        {/* FEATURES */}
        <div className={styles.sectionLabel}>Explorar</div>

        <div className={styles.cardsGrid}>
          <Link to="/pointsOfInterest" className={styles.card}>
            <div className={styles.cardBody}>
              <span className={styles.cardCategory}>Coleção</span>
              <h3 className={styles.cardTitle}>Salas e pontos</h3>
              <p className={styles.cardDesc}>
                Descubra os espaços e os objetos que contam a história da cidade.
              </p>
            </div>
          </Link>

          <Link to="/routes" className={styles.card}>
            <div className={styles.cardBody}>
              <span className={styles.cardCategory}>Itinerários</span>
              <h3 className={styles.cardTitle}>Percursos guiados</h3>
              <p className={styles.cardDesc}>
                Siga percursos pensados para diferentes idades e interesses.
              </p>
            </div>
          </Link>

          <Link to="/challenges" className={styles.card}>
            <div className={styles.cardBody}>
              <span className={styles.cardCategory}>Interativo</span>
              <h3 className={styles.cardTitle}>Desafios</h3>
              <p className={styles.cardDesc}>
                Participe em atividades e teste os seus conhecimentos.
              </p>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}