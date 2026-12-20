
import React from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './styles.module.scss';

export default function Ponto() {

  return (
    <div className={styles.pageLayout}>

      <Sidebar />

      <main className={styles.mainContent}>

        <Header />

        <div className={styles.content}>

          <h2 className={styles.title}>
            A origem da cidade
          </h2>

          <p className={styles.breadcrumb}>
            Sala 01 · História · Ponto 03
          </p>

          <section className={styles.card}>

            {/* COLUNA ESQUERDA */}
            <div className={styles.leftColumn}>

              <p className={styles.eyebrow}>
                CASA DA MEMÓRIA · HISTÓRIA
              </p>

              <h2 className={styles.introTitle}>
                Conheça os primeiros núcleos de povoamento
                e as transformações que deram origem à cidade.
              </h2>

              <div className={styles.historySection}>

                <h3>Os primeiros habitantes</h3>

                <p>
                  Os primeiros registos de ocupação remontam ao
                  século XII, quando pequenas comunidades começaram
                  a estabelecer-se junto das zonas agrícolas e dos
                  principais caminhos de ligação entre povoações.
                </p>

                <p>
                  A agricultura, a criação de animais e os pequenos
                  ofícios constituíam a base da economia local.
                </p>

              </div>

            </div>

            {/* COLUNA DIREITA */}
            <div className={styles.rightColumn}>

              <div className={styles.historySection}>

                <h3>O crescimento da povoação</h3>

                <p>
                  Durante os séculos XVI e XVII, o aumento da atividade
                  comercial contribuiu para o desenvolvimento do centro
                  da povoação. Surgiram novos espaços de comércio,
                  edifícios religiosos e locais de encontro comunitário.
                </p>

                <p>
                  As antigas rotas comerciais desempenharam um papel
                  importante na ligação entre as diferentes comunidades,
                  permitindo a circulação de produtos, conhecimentos
                  e tradições.
                </p>

              </div>

              <div className={styles.historySection}>

                <h3>A transformação urbana</h3>

                <p>
                  No século XIX, a construção de novas estradas e a
                  expansão das atividades artesanais impulsionaram
                  o crescimento urbano.
                </p>

                <p>
                  As antigas habitações deram gradualmente lugar a
                  novos edifícios, enquanto as ruas e praças passaram
                  a assumir funções centrais na vida social e económica.
                </p>

              </div>

              <div className={styles.historySection}>

                <h3>Uma história que continua</h3>

                <p>
                  A história da cidade não pertence apenas ao passado.
                  Continua a ser construída diariamente pelas pessoas,
                  pelas suas tradições e pelas memórias que partilham.
                </p>

                <p>
                  Na Casa da Memória, cada objeto conta uma história
                  e cada história ajuda a compreender quem somos.
                </p>

              </div>

            </div>

          </section>

          {/* SABIA QUE */}
          <section className={styles.factCard}>

            <div>
              <span className={styles.factLabel}>
                CURIOSIDADE HISTÓRICA
              </span>

              <h3>Sabia que...</h3>

              <p>
                O traçado de algumas das ruas mais antigas conserva
                marcas de diferentes épocas, refletindo a evolução
                da povoação ao longo de vários séculos.
              </p>
            </div>

            <div className={styles.factsList}>

              <p>
                <strong>01.</strong>
                Algumas ruas seguiram antigos caminhos utilizados
                pelos agricultores.
              </p>

              <p>
                <strong>02.</strong>
                A praça central terá sido um dos primeiros locais
                de comércio e encontro.
              </p>

              <p>
                <strong>03.</strong>
                Muitas famílias mantiveram os mesmos ofícios
                durante várias gerações.
              </p>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}
