import React from 'react';
import styles from './styles.module.scss';

export default function Header() {
  return (
    <header className={styles.topHeader}>
      <h1 className={styles.pageTitle}>Casa da Memória</h1>
      <span className={styles.subtitle}>Guia digital do museu</span>
    </header>
  );
}