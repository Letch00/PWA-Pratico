import React from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

const salas = [
  {
    id: 1,
    title: 'Sala de História',
    info: '12 pontos · 4 min',
    image: 'https://picsum.photos/id/1015/400/300',
  },
  {
    id: 2,
    title: 'Ofícios e tradições',
    info: '8 pontos · 6 min',
    image: 'https://picsum.photos/id/1016/400/300',
  },
  {
    id: 3,
    title: 'Memórias do quotidiano',
    info: '10 pontos · 8 min',
    image: 'https://picsum.photos/id/1018/400/300',
  },
  {
    id: 4,
    title: 'A cidade em movimento',
    info: '6 pontos · 5 min',
    image: 'https://picsum.photos/id/1020/400/300',
  },
];

export default function Percursos() {
  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <h2 className={styles.title}>Explorar o museu</h2>
          <p className={styles.subtitle}>
            Salas, objetos e histórias à sua espera.
          </p>

          {/* Search */}
          <div className={styles.searchBar}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Pesquisar salas e conteúdos"
              className={styles.searchInput}
            />
          </div>

          {/* Cards */}
          <div className={styles.cardsGrid}>
            {salas.map((sala) => (
              <div key={sala.id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <img
                    src={sala.image}
                    alt={sala.title}
                    className={styles.cardImage}
                  />
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{sala.title}</h3>
                  <p className={styles.cardInfo}>{sala.info}</p>
                  <a href="#" className={styles.cardLink}>
                    Ver sala →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}