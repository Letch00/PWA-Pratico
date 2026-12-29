import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';          // ← Header que já existe
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSession } from '../../services/api/visit';

const STATUS = {
  confirmed: { label: 'Confirmada', plural: 'Confirmadas' },
  ready: { label: 'Pronta para levantamento', plural: 'Prontas para levantamento' },
  delivered: { label: 'Entregue', plural: 'Entregues' },
};

const formatPrice = (value) =>
  `${Number(value).toFixed(2).replace('.', ',')} €`;

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })
    : '';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadOrders() {
    setLoading(true);
    setError('');

    try {
      const session = await getSession();

      const res = await apiFetch(`/orders/session/${session}`, {
        headers: {
          'x-visitor-token': localStorage.getItem('visitSessionToken'),
        },
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Erro ao carregar encomendas.');
      }

      setOrders(Array.isArray(result) ? result : result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />   {/* Header já existente */}

        <div className={styles.content}>
          <div className={styles.page}>
            <span className={styles.eyebrow}>Loja do museu</span>
            <h2 className={styles.title}>Encomendas</h2>
            <p className={styles.subtitle}>
              Consulte as encomendas recentes e o estado de levantamento no museu.
            </p>

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.summary}>
              {Object.entries(STATUS).map(([key, { plural }]) => (
                <div
                  key={key}
                  className={`${styles.summaryCard} ${styles[key] || ''}`}
                >
                  <span>{plural}</span>
                  <strong>
                    {orders.filter((order) => order.status === key).length}
                  </strong>
                </div>
              ))}
            </div>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <h3>Encomendas recentes</h3>
                <button
                  type="button"
                  className={styles.refreshButton}
                  onClick={loadOrders}
                  disabled={loading}
                >
                  Atualizar
                </button>
              </div>

              {loading && <p>A carregar encomendas...</p>}

              {!loading && !error && !orders.length && (
                <p>Ainda não tens encomendas.</p>
              )}

              {!loading && orders.length > 0 && (
                <div className={styles.tableWrapper}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Encomenda</th>
                        <th>Cliente</th>
                        <th>Data</th>
                        <th>Total</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td>
                            <strong>#{order._id.slice(-6).toUpperCase()}</strong>
                          </td>
                          <td>
                            {order.customerName ||
                              order.name ||
                              order.customer?.name ||
                              '—'}
                          </td>
                          <td>{formatDate(order.createdAt)}</td>
                          <td>{formatPrice(order.total)}</td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                styles[order.status] || ''
                              }`}
                            >
                              {STATUS[order.status]?.label || order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}