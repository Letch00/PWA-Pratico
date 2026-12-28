import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSession } from '../../services/api/visit';

const STATUS = {
  confirmed: 'Pedido',
  ready: 'Pronta para levantamento',
  delivered: 'Entregue',
};

export default function Shop() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem('shopCart') || '{}');
  });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState('');

  const cartCount = Object.values(cart).reduce(
    (total, quantity) => total + quantity,
    0
  );

  useEffect(() => {
    localStorage.setItem('shopCart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    apiFetch('/products?limit=100')
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Erro ao carregar produtos.');
        setProducts(result.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function loadOrders() {
    setOrdersLoading(true);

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
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function addToCart(product) {
    setCart((current) => {
      const next = { ...current };
      next[product._id] = Math.min(
        (next[product._id] || 0) + 1,
        product.stock
      );
      return next;
    });
  }

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <div className={styles.sectionHeading}>
            <div>
              <h2 className={styles.title}>Loja do museu</h2>
              <p className={styles.subtitle}>
                Recordações e produtos disponíveis no museu.
              </p>
            </div>

            <button
              type="button"
              className={styles.submitBtn}
              onClick={() => navigate('../cart')}
            >
              Carrinho ({cartCount})
            </button>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          {loading && <p>A carregar produtos...</p>}

          {!loading && products.length === 0 && (
            <p>Sem produtos disponíveis.</p>
          )}

          <div className={styles.productsGrid}>
            {products.map((product) => (
              <div key={product._id} className={styles.productCard}>
                <div className={styles.imageWrapper}>
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      className={styles.productImage}
                    />
                  )}
                </div>

                <div className={styles.productBody}>
                  <h3 className={styles.productName}>{product.name}</h3>
                  <p>{product.category}</p>
                  <p>{product.description}</p>

                  <p>
                    {product.stock > 0
                      ? `Em stock: ${product.stock}`
                      : 'Esgotado'}
                  </p>

                  <p className={styles.productPrice}>
                    {Number(product.price).toFixed(2).replace('.', ',')} €
                  </p>

                  <button
                    type="button"
                    className={styles.addButton}
                    disabled={
                      product.stock < 1 ||
                      (cart[product._id] || 0) >= product.stock
                    }
                    onClick={() => addToCart(product)}
                  >
                    Adicionar ao carrinho
                  </button>
                </div>
              </div>
            ))}
          </div>

          <section className={styles.ordersBox}>
            <div className={styles.sectionHeading}>
              <h3>As minhas encomendas</h3>

              <button
                type="button"
                className={styles.refreshButton}
                onClick={loadOrders}
              >
                Atualizar
              </button>
            </div>

            {ordersLoading && <p>A carregar encomendas...</p>}

            {!ordersLoading && !orders.length && (
              <p>Ainda não tens encomendas.</p>
            )}

            {orders.map((order) => (
              <article className={styles.orderCard} key={order._id}>
                <div>
                  <strong>
                    Encomenda #{order._id.toUpperCase()}
                  </strong>
                  <span>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString('pt-PT')
                      : ''}
                  </span>
                </div>

                <p>
                  {order.items
                    .map((item) => `${item.quantity} × ${item.name}`)
                    .join(', ')}
                </p>

                <div className={styles.sectionHeading}>
                  <strong>
                    {Number(order.total).toFixed(2).replace('.', ',')} €
                  </strong>
                  <span className={styles.orderStatus}>
                    {STATUS[order.status] || order.status}
                  </span>
                </div>
              </article>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
