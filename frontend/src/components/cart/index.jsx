import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSessionCredentials } from '../../services/api/visit';

export default function Cart() {
  const navigate = useNavigate();

  // Dados do cliente
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Método de pagamento ('mbway' ou 'card')
  const [paymentMethod, setPaymentMethod] = useState('mbway');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckout(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const cart = JSON.parse(localStorage.getItem('shopCart') || '{}');

    // o carrinho é guardado como { idDoProduto: quantidade }
    const items = Object.entries(cart).map(([product, quantity]) => ({ product, quantity }));

    try {
      const { sessionId, token } = await getSessionCredentials();

      // pagamento simulado: os dados de pagamento não são enviados para o servidor
      const res = await apiFetch(`/orders/session/${sessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-visitor-token': token },
        body: JSON.stringify({ customerName: name, customerEmail: email, items }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Erro ao finalizar compra.');

      // Limpa o carrinho após sucesso
      localStorage.removeItem('shopCart');
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <div className={styles.sectionHeading}>
            <div>
              <h2 className={styles.title}>Finalizar Compra</h2>
              <p className={styles.subtitle}>
                Preenche os teus dados e escolhe o método de pagamento.
              </p>
            </div>

            <button
              type="button"
              className={styles.addButton}
              onClick={() => navigate('../shop')}
            >
              Voltar à loja
            </button>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.productCard}>
            <div className={styles.productBody}>
              {/* Dados Pessoais */}
              <h3 className={styles.productName}>Dados do Cliente</h3>

              <form onSubmit={handleCheckout} className={styles.checkoutForm}>
                <label>
                  Nome
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="O teu nome completo"
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemplo@email.com"
                  />
                </label>

                <h4 className={styles.paymentTitle}>Método de pagamento</h4>

                <div className={styles.paymentOptions}>
                  <label className={styles.paymentOptionCard}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="mbway"
                      checked={paymentMethod === 'mbway'}
                      onChange={() => setPaymentMethod('mbway')}
                    />
                    MB WAY
                  </label>

                  <label className={styles.paymentOptionCard}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                    />
                    Cartão de Crédito
                  </label>
                </div>

                {paymentMethod === 'mbway' && (
                  <div className={styles.paymentFields}>
                    <label>
                      Número de Telemóvel
                      <input
                        type="tel"
                        required
                        maxLength={9}
                        pattern="[9][1236][0-9]{7}"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="912 345 678"
                      />
                    </label>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className={styles.paymentFields}>
                    <label>
                      Número do Cartão
                      <input
                        type="text"
                        required
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="0000 0000 0000 0000"
                      />
                    </label>

                    <div className={styles.cardRow}>
                      <label>
                        Validade (MM/AA)
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="12/28"
                        />
                      </label>

                      <label>
                        CVV
                        <input
                          type="text"
                          required
                          maxLength={3}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="123"
                        />
                      </label>
                    </div>
                  </div>
                )}

                <button type="submit" className={styles.submitBtn} disabled={loading}>
                  {loading ? 'A processar...' : 'Finalizar encomenda'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}