import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const [museum, setMuseum] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/museum')
      .then((res) => {
        if (!res.ok) throw new Error('Erro ao carregar os dados do museu');
        return res.json();
      })
      .then((data) => setMuseum(data))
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
          <Link to="/routes" className={styles.btnStart}>
            Começar visita →
          </Link>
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