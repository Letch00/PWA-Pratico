import React, { useState, useEffect } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

export default function MuseumPage() {
  const [museum, setMuseum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/museum')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Erro ao carregar dados do museu.');
        return data;
      })
      .then((data) => setMuseum(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className={styles.museumLayout}>
        <Sidebar />
        <main className={styles.mainContent}>
          <Header />
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar informações do museu…</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !museum) {
    return (
      <div className={styles.museumLayout}>
        <Sidebar />
        <main className={styles.mainContent}>
          <Header />
          <div className={styles.stateBox}>
            <p>❌ {error || 'Dados do museu não encontrados.'}</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>SOBRE O MUSEU</span>
          <h2 className={styles.pageTitle}>{museum.name}</h2>
          <p className={styles.pageSubtitle}>
            História e informações · {museum.name}
          </p>
        </div>

        <section className={styles.card}>
          {/* COLUNA ESQUERDA */}
          <div className={styles.leftColumn}>
            <p className={styles.eyebrowCard}>
              {museum.name.toUpperCase()} · HISTÓRIA
            </p>

            <h3 className={styles.introTitle}>{museum.description}</h3>

            {museum.image && museum.image !== 'image' && (
              <img
                src={museum.image}
                alt={museum.name}
                className={styles.heroImage}
              />
            )}

            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Horário</span>
                <span className={styles.infoValue}>{museum.hourAvailable || '—'}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Email</span>
                <span className={styles.infoValue}>{museum.contacts?.email || '—'}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Telefone</span>
                <span className={styles.infoValue}>{museum.contacts?.phone || '—'}</span>
              </div>
            </div>

            <div className={styles.historySection}>
              <h4>Os primeiros habitantes</h4>
              <p>
                Os primeiros registos de ocupação remontam ao século XII, quando pequenas
                comunidades começaram a estabelecer-se junto das zonas agrícolas e dos
                principais caminhos de ligação entre povoações.
              </p>
              <p>
                A agricultura, a criação de animais e os pequenos ofícios constituíam a base
                da economia local.
              </p>
            </div>
          </div>

          {/* COLUNA DIREITA */}
          <div className={styles.rightColumn}>
            <div className={styles.historySection}>
              <h4>O crescimento da povoação</h4>
              <p>
                Durante os séculos XVI e XVII, o aumento da atividade comercial contribuiu
                para o desenvolvimento do centro da povoação. Surgiram novos espaços de
                comércio, edifícios religiosos e locais de encontro comunitário.
              </p>
              <p>
                As antigas rotas comerciais desempenharam um papel importante na ligação
                entre as diferentes comunidades, permitindo a circulação de produtos,
                conhecimentos e tradições.
              </p>
            </div>

            <div className={styles.historySection}>
              <h4>A transformação urbana</h4>
              <p>
                No século XIX, a construção de novas estradas e a expansão das atividades
                artesanais impulsionaram o crescimento urbano.
              </p>
              <p>
                As antigas habitações deram gradualmente lugar a novos edifícios, enquanto as
                ruas e praças passaram a assumir funções centrais na vida social e económica.
              </p>
            </div>

            <div className={styles.historySection}>
              <h4>Uma história que continua</h4>
              <p>
                A história da cidade não pertence apenas ao passado. Continua a ser construída
                diariamente pelas pessoas, pelas suas tradições e pelas memórias que partilham.
              </p>
              <p>
                No espaço <strong>{museum.name}</strong>, cada objeto conta uma história e
                cada história ajuda a compreender quem somos.
              </p>
            </div>
          </div>
        </section>

        {/* SECÇÃO INFERIOR: SABIA QUE */}
        <section className={styles.factCard}>
          <div>
            <span className={styles.factLabel}>CURIOSIDADE HISTÓRICA</span>
            <h3>Sabia que…</h3>
            <p>
              O traçado de algumas das ruas mais antigas conserva marcas de diferentes épocas,
              refletindo a evolução da povoação ao longo de vários séculos.
            </p>
          </div>

          <div className={styles.factsList}>
            <p>
              <strong>01.</strong>
              Algumas ruas seguiram antigos caminhos utilizados pelos agricultores.
            </p>
            <p>
              <strong>02.</strong>
              A praça central terá sido um dos primeiros locais de comércio e encontro.
            </p>
            <p>
              <strong>03.</strong>
              Muitas famílias mantiveram os mesmos ofícios durante várias gerações.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}