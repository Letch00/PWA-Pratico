import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

// ---------- DADOS SIMULADOS (mock) ----------
// Depois substitui por fetch/axios à tua API
const MOCK_STATS = {
  responses: 428,
  responsesWeek: '+34 esta semana',
  globalRating: 4.7,
  globalRatingLabel: 'Muito positiva',
  visits: 4.5,
  visitsMonth: '+12 este mês',
  orders: 96,
  ordersPending: '18 por preparar',
};

const MOCK_FEEDBACK = [
  { id: 1, date: '14 nov.', rating: 5, comment: 'Visita muito interessante!', session: '#V-1842' },
  { id: 2, date: '14 nov.', rating: 4, comment: 'Boa organização das salas.', session: '#V-1839' },
  { id: 3, date: '13 nov.', rating: 5, comment: 'Conteúdos claros e úteis.', session: '#V-1828' },
];

const MOCK_ORDERS = [
  { id: '#1048', customer: 'Maria Costa', date: '14 nov.', total: '24,50 €', status: 'Confirmada', statusKey: 'confirmed' },
  { id: '#1047', customer: 'João Silva', date: '14 nov.', total: '18,00 €', status: 'Pronta p/ levantamento', statusKey: 'ready' },
  { id: '#1046', customer: 'Inês Rocha', date: '13 nov.', total: '31,40 €', status: 'Entregue', statusKey: 'delivered' },
  { id: '#1045', customer: 'Rui Mendes', date: '13 nov.', total: '6,50 €', status: 'Confirmada', statusKey: 'confirmed' },
];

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

// ---------- PÁGINA ----------
export default function SatisfactionPage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [feedback, setFeedback] = useState(MOCK_FEEDBACK);
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [loading, setLoading] = useState(false);

  // Quando tiveres a API, descomenta e adapta:
  // useEffect(() => {
  //   setLoading(true);
  //   Promise.all([
  //     fetch('/api/stats').then(r => r.json()),
  //     fetch('/api/feedback').then(r => r.json()),
  //     fetch('/api/orders').then(r => r.json()),
  //   ])
  //     .then(([s, f, o]) => { setStats(s); setFeedback(f); setOrders(o); })
  //     .finally(() => setLoading(false));
  // }, []);

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>Satisfação e encomendas</h2>
          <p className={styles.pageSubtitle}>
            Consulte feedback e acompanhe as compras da loja.
          </p>
        </div>

        {/* Cartões de estatísticas */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Respostas</span>
            <span className={styles.statValue}>{stats.responses}</span>
            <span className={styles.statHint}>{stats.responsesWeek}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Média global</span>
            <span className={styles.statValue}>{stats.globalRating} / 5</span>
            <span className={styles.statHint}>{stats.globalRatingLabel}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Crianças</span>
            <span className={styles.statValue}>{stats.visits} / 5</span>
            <span className={styles.statHint}>{stats.visitsMonth}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Encomendas</span>
            <span className={styles.statValue}>{stats.orders}</span>
            <span className={styles.statHint}>{stats.ordersPending}</span>
          </div>
        </div>

        {/* Respostas de satisfação */}
        <section className={styles.panel}>
          <h3 className={styles.panelTitle}>Respostas de satisfação</h3>
          <ul className={styles.feedbackList}>
            {feedback.map((item) => (
              <li key={item.id} className={styles.feedbackRow}>
                <div className={styles.feedbackLeft}>
                  <span className={styles.feedbackDate}>{item.date}</span>
                  <span className={styles.feedbackDot}>·</span>
                  <Stars rating={item.rating} />
                </div>
                <div className={styles.feedbackComment}>{item.comment}</div>
                <div className={styles.feedbackSession}>Sessão {item.session}</div>
              </li>
            ))}
          </ul>
        </section>

        {/* Encomendas recentes */}
        <section className={styles.panel}>
          <h3 className={styles.panelTitle}>Encomendas recentes</h3>
          <ul className={styles.ordersList}>
            {orders.map((order) => (
              <li key={order.id} className={styles.orderRow}>
                <div className={styles.orderLeft}>
                  <span className={styles.orderId}>{order.id}</span>
                  <span className={styles.orderDot}>·</span>
                  <span className={styles.orderCustomer}>{order.customer}</span>
                </div>
                <div className={styles.orderMiddle}>
                  {order.date} · {order.total}
                </div>
                <div className={`${styles.orderStatus} ${styles[order.statusKey]}`}>
                  {order.status}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}