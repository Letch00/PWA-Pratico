
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSessionCredentials } from '../../services/api/visit';

export default function Cart() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem('shopCart') || '{}')
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const cartItems = Object.entries(cart).filter(([, quantity]) => quantity > 0);

  const cartTotal = cartItems.reduce((total, [id, quantity]) => {
    const product = products.find((item) => item._id === id);
    return total + (product ? product.price * quantity : 0);
  }, 0);

  useEffect(() => {
    localStorage.setItem('shopCart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    apiFetch('/products?limit=100')
      .then(async (res) => {
        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.message || 'Erro ao carregar produtos.');
        }

        setProducts(result.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function changeQuantity(product, amount) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[product._id] || 0) + amount;

      if (quantity <= 0) {
        delete next[product._id];
      } else {
        next[product._id] = Math.min(quantity, product.stock);
      }

      return next;
    });
  }

  async function submitOrder(event) {
    event.preventDefault();

    if (!customerName.trim() || !customerEmail.trim()) {
      setError('Preenche o nome e o email.');
      return;
    }

    if (!cartItems.length) {
      setError('O carrinho está vazio.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const { sessionId, token } = await getSessionCredentials();

      const res = await apiFetch(`/orders/session/${sessionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-visitor-token': token,
        },
        body: JSON.stringify({
          customerName,
          customerEmail,
          items: cartItems.map(([product, quantity]) => ({
            product,
            quantity,
          })),
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Não foi possível fazer o pedido.');
      }

      setCart({});
      localStorage.removeItem('shopCart');

      alert('Pedido enviado com sucesso! Podes acompanhar o estado na loja.');
      navigate('/shop');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <Link to="/shop" className={styles.backLink}>
            ← Voltar à loja
          </Link>

          <h2 className={styles.title}>O meu carrinho</h2>
          <p className={styles.subtitle}>
            Confirma os produtos e os dados para fazer o teu pedido.
          </p>

          {error && <p className={styles.error}>{error}</p>}

          {loading && <p>A carregar carrinho...</p>}

          {!loading && !cartItems.length && (
            <p>O carrinho está vazio. <Link to="/shop">Ver produtos</Link></p>
          )}

          {!loading && cartItems.length > 0 && (
            <>
              <section className={styles.cartBox}>
                {cartItems.map(([id, quantity]) => {
                  const product = products.find((item) => item._id === id);

                  if (!product) return null;

                  return (
                    <div className={styles.cartLine} key={id}>
                      <div>
                        <strong>{product.name}</strong>
                        <p>
                          {Number(product.price).toFixed(2).replace('.', ',')} € / unidade
                        </p>
                      </div>

                      <div className={styles.quantityControls}>
                        <button
                          type="button"
                          onClick={() => changeQuantity(product, -1)}
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          disabled={quantity >= product.stock}
                          onClick={() => changeQuantity(product, 1)}
                        >
                          +
                        </button>

                        <button
                          type="button"
                          className={styles.removeButton}
                          onClick={() =>
                            setCart((current) => {
                              const next = { ...current };
                              delete next[id];
                              return next;
                            })
                          }
                        >
                          Remover
                        </button>
                      </div>

                      <strong>
                        {(product.price * quantity).toFixed(2).replace('.', ',')} €
                      </strong>
                    </div>
                  );
                })}

                <div className={styles.sectionHeading}>
                  <h3>Total</h3>
                  <strong>
                    {cartTotal.toFixed(2).replace('.', ',')} €
                  </strong>
                </div>
              </section>

              <section className={styles.cartBox}>
                <h3>Dados para levantamento</h3>

                <form className={styles.checkoutForm} onSubmit={submitOrder}>
                  <label>
                    Nome
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </label>

                  <label>
                    Email
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                    />
                  </label>

                  <p>
                    O pedido será registado para levantamento no museu.
                  </p>

                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={submitting}
                  >
                    {submitting ? 'A enviar pedido...' : 'Confirmar pedido'}
                  </button>
                </form>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
