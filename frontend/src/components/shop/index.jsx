import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSession } from '../../services/api/visit';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [score, setScore] = useState(0);
  const [clarity, setClarity] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiFetch('/products?limit=50')
      .then((res) => {
        if (!res.ok) throw new Error('Erro ao carregar os produtos');
        return res.json();
      })
      .then((result) => setProducts(result.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!score || !clarity) {
      alert('Escolhe as duas classificações');
      return;
    }

    // a avaliação fica ligada à sessão de visita; o servidor só aceita
    // se essa sessão já concluiu um percurso
    getSession()
      .then((session) =>
        apiFetch('/ratings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session, score, clarityRating: clarity, message }),
        })
      )
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Erro ao enviar a avaliação');

        setScore(0);
        setClarity(0);
        setMessage('');
        alert('Avaliação enviada!');
      })
      .catch((err) => alert(err.message));
  };

  const renderStars = (value, setValue) => {
    return (
      <div className={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`${styles.star} ${star <= value ? styles.filled : ''}`}
            onClick={() => setValue(star)}
          >
            ★
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <h2 className={styles.title}>Loja do museu</h2>
          <p className={styles.subtitle}>Recordações e avaliação da visita.</p>

          {loading && <p>A carregar produtos...</p>}
          {error && <p>{error}</p>}
          {!loading && !error && products.length === 0 && <p>Sem produtos disponíveis.</p>}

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
                  <p>{product.stock > 0 ? `Em stock: ${product.stock}` : 'Esgotado'}</p>
                  <p className={styles.productPrice}>
                    {product.price.toFixed(2).replace('.', ',')} €
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.ratingBox}>
            <h3 className={styles.ratingTitle}>Avalia a tua visita</h3>
            <p>Só podes avaliar depois de concluíres um percurso.</p>

            <form onSubmit={handleSubmit}>
              <div className={styles.ratingRow}>
                <span className={styles.ratingLabel}>Classificação global</span>
                {renderStars(score, setScore)}
              </div>

              <div className={styles.ratingRow}>
                <span className={styles.ratingLabel}>Clareza dos conteúdos</span>
                {renderStars(clarity, setClarity)}
              </div>

              <div className={styles.commentRow}>
                <input
                  type="text"
                  placeholder="Comentário (opcional)"
                  className={styles.commentInput}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button type="submit" className={styles.submitBtn}>
                  Enviar avaliação
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}