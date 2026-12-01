import React, { useState } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

const products = [
  {
    id: 1,
    name: 'Livro de memórias',
    price: 24.9,
    image: 'https://picsum.photos/id/24/400/300',
  },
  {
    id: 2,
    name: 'Coleção de postais',
    price: 6.5,
    image: 'https://picsum.photos/id/1015/400/300',
  },
  {
    id: 3,
    name: 'Caneca do museu',
    price: 9.9,
    image: 'https://picsum.photos/id/30/400/300',
  },
];

export default function Shop() {
  const [overallRating, setOverallRating] = useState(0);
  const [clarityRating, setClarityRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log({
      overallRating,
      clarityRating,
      comment,
    });
    alert('Avaliação enviada!');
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

          <div className={styles.productsGrid}>
            {products.map((product) => (
              <div key={product.id} className={styles.productCard}>
                <div className={styles.imageWrapper}>
                  <img
                    src={product.image}
                    alt={product.name}
                    className={styles.productImage}
                  />
                </div>
                <div className={styles.productBody}>
                  <h3 className={styles.productName}>{product.name}</h3>
                  <p className={styles.productPrice}>
                    {product.price.toFixed(2).replace('.', ',')} €
                  </p>
                </div>
              </div>
            ))}
          </div>

          
          <div className={styles.ratingBox}>
            <h3 className={styles.ratingTitle}>Avalia a tua visita</h3>

            <form onSubmit={handleSubmit}>
              <div className={styles.ratingRow}>
                <span className={styles.ratingLabel}>Classificação global</span>
                {renderStars(overallRating, setOverallRating)}
              </div>

              <div className={styles.ratingRow}>
                <span className={styles.ratingLabel}>Clareza dos conteúdos</span>
                {renderStars(clarityRating, setClarityRating)}
              </div>

              <div className={styles.commentRow}>
                <input
                  type="text"
                  placeholder="Comentário opcional..."
                  className={styles.commentInput}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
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