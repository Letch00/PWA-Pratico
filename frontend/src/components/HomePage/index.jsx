import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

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

        <h2 className={styles.welcomeTitle}>
          Bem-vindo à {museum?.name || 'Casa da Memória'}
        </h2>
        <p className={styles.welcomeSubtitle}>
          {museum?.description || 'Explore a história da cidade, ao seu ritmo.'}
        </p>

        <div
          className={styles.heroBanner}
          style={
            museum?.image && museum.image !== 'image'
              ? { backgroundImage: `url(${museum.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
              : undefined
          }
        >
          <h3 className={styles.heroTitle}>UMA VIAGEM PELA MEMÓRIA DA CIDADE</h3>
          <p className={styles.heroDesc}>
            Histórias, objetos e pessoas que nos ligam.
          </p>
          <button className={styles.btnStart}>Começar visita</button>
        </div>

        {/* Informações gerais do museu exigidas no guia */}
        {!loading && museum && (
          <div className={styles.cardsGrid} style={{ marginBottom: '24px' }}>
            <div className={styles.card}>
              <h4>Horário</h4>
              <p>{museum.hourAvailable}</p>
            </div>
            <div className={styles.card}>
              <h4>Contactos</h4>
              <p>Email: {museum.contacts?.email}</p>
              <p>Telefone: {museum.contacts?.phone}</p>
            </div>
          </div>
        )}

        <div className={styles.cardsGrid}>
          <div className={styles.card}>
            <h4>Salas e pontos</h4>
          </div>
          <div className={styles.card}>
            <h4>Percursos guiados</h4>
          </div>
          <div className={styles.card}>
            <h4>Desafios</h4>
          </div>
        </div>
      </main>
    </div>
  );
}
