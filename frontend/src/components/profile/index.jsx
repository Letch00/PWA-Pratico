import React, { useState } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

// Dados simulados (mock) — depois substitui por fetch à API
const MOCK_USER = {
  role: 'Visitante',
  name: 'Maria Costa',
  username: 'maria.costa',
  email: 'maria.costa@example.com',
  phone: '+351 912 345 678',
};

export default function Profile() {
  const [user, setUser] = useState(MOCK_USER);

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>ÁREA PESSOAL</span>
          <h2 className={styles.pageTitle}>O meu perfil</h2>
          <p className={styles.pageSubtitle}>
            Consulte os dados da sua conta.
          </p>
        </div>

        <section className={styles.profileCard}>
          <span className={styles.roleBadge}>{user.role}</span>
          <h3 className={styles.userName}>{user.name}</h3>
          <p className={styles.userSub}>Dados pessoais</p>

          <div className={styles.fields}>
            <div className={styles.fieldRow}>
              <span className={styles.fieldLabel}>Nome de utilizador (username)</span>
              <span className={styles.fieldValue}>{user.username}</span>
            </div>
            <div className={styles.fieldRow}>
              <span className={styles.fieldLabel}>Email</span>
              <span className={styles.fieldValue}>{user.email}</span>
            </div>
            <div className={styles.fieldRow}>
              <span className={styles.fieldLabel}>Telefone</span>
              <span className={styles.fieldValue}>{user.phone}</span>
            </div>
          </div>

          <button className={styles.btnEdit}>Editar perfil</button>
        </section>
      </main>
    </div>
  );
}