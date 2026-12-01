import React from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

export default function HomePage() {
  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <h2 className={styles.welcomeTitle}>Bem-vindo à Casa da Memória</h2>
        <p className={styles.welcomeSubtitle}>
          Explore a história da cidade, ao seu ritmo.
        </p>

        <div className={styles.heroBanner}>
          <h3 className={styles.heroTitle}>UMA VIAGEM PELA MEMÓRIA DA CIDADE</h3>
          <p className={styles.heroDesc}>
            Histórias, objetos e pessoas que nos ligam.
          </p>
          <button className={styles.btnStart}>Começar visita</button>
        </div>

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