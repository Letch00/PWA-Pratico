import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from './styles.module.scss';

const menuItems = [
  { id: 'visao', label: 'Visão geral', icon: '▦', path: '/' },
  { id: 'museu', label: 'Museu', icon: '⌂', path: '/museu' },
  { id: 'salas', label: 'Salas e pontos', icon: '◎', path: '/salas' },
  { id: 'percursos', label: 'Percursos', icon: '↪', path: '/route' },
  { id: 'desafios', label: 'Desafios', icon: '◆', path: '/desafios' },
  { id: 'satisfacao', label: 'Satisfação', icon: '♡', path: '/satisfacao' },
  { id: 'loja', label: 'Loja', icon: '▣', path: '/loja' },
  { id: 'encomendas', label: 'Encomendas', icon: '☰', path: '/encomendas' },
  { id: 'mensagens', label: 'Mensagens', icon: '○', path: '/mensagens' },
  { id: 'equipa', label: 'Equipa', icon: '△', path: '/equipa' },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoTop}>MUSEU</span>
        <span className={styles.logoBottom}>
          CASA DA
          <br />
          MEMÓRIA
        </span>
      </div>

      <nav className={styles.menu}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={`${styles.menuItem} ${isActive ? styles.active : ''}`}
            >
              <span className={styles.icon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}