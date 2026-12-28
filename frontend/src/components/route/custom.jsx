import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';
import { apiFetch } from '../../services/api/config';
import { getSession } from '../../services/api/visit';

export default function CustomRoute() {
  const navigate = useNavigate();
  const [points, setPoints] = useState([]);
  const [name, setName] = useState('');
  const [chosen, setChosen] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/points?limit=100')
      .then((res) => res.json())
      .then((result) => setPoints(result.data))
      .catch(() => setError('Erro ao carregar os pontos'));
  }, []);

  const toggle = (id) => {
    setChosen((current) =>
      current.includes(id) ? current.filter((p) => p !== id) : [...current, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    getSession()
      .then((session) =>
        apiFetch('/routes/custom', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session, name, points: chosen }),
        })
      )
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok) throw new Error(result.message || 'Erro ao criar o percurso');
        navigate(`/routes/${result.route._id}`);
      })
      .catch((err) => setError(err.message));
  };

  return (
    <div className={styles.pageLayout}>
      <Sidebar />
      <main className={styles.mainContent}>
        <Header />
        <div className={styles.content}>
          <Link to="/routes" className={styles.cardLink}>← Voltar aos percursos</Link>
          <h2 className={styles.title}>O meu percurso</h2>
          <p className={styles.subtitle}>Escolhe os pontos que queres visitar.</p>

          <form onSubmit={handleSubmit}>
            <input type="text" placeholder="Nome do percurso" className={styles.searchInput}
              value={name} onChange={(e) => setName(e.target.value)} required />

            <div style={{ margin: '16px 0' }}>
              {points.map((point) => (
                <label key={point._id} style={{ display: 'block', marginBottom: 8 }}>
                  <input type="checkbox" checked={chosen.includes(point._id)}
                    onChange={() => toggle(point._id)} /> {point.title}
                </label>
              ))}
            </div>

            {error && <p>{error}</p>}
            <button type="submit" className={styles.cardLink} disabled={chosen.length === 0}>
              Criar percurso ({chosen.length} pontos)
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}