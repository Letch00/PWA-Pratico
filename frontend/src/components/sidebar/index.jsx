import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from './styles.module.scss';

const menuItems = [
  { id: 'general', label: 'Visão geral', icon: '▦', path: '/' },
  { id: 'museu', label: 'Museu', icon: '⌂', path: '/museum' },
  { id: 'points', label: 'Pontos de interesse', icon: '◎', path: '/pointsOfInterest' },
  { id: 'rooms', label: 'Salas', icon: '⌂', path: '/rooms' }, // CORRIGIDO (era '/room')
  { id: 'routes', label: 'Percursos', icon: '↪', path: '/routes' },
  { id: 'challenges', label: 'Desafios', icon: '◆', path: '/challenges' },
  { id: 'satisfacao', label: 'Satisfação', icon: '♡', path: '/ratings' }, //MUDAR ISTO PARA INGLES
  { id: 'shop', label: 'Loja', icon: '▣', path: '/shop' },
  { id: 'encomendas', label: 'Encomendas', icon: '☰', path: '/encomendas' }, //MUDAR ISTO PARA INGLES
  { id: 'contacts', label: 'Mensagens', icon: '○', path: '/contacts' },
  { id: 'profile', label: 'Perfil', icon: '△', path: '/profile' },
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