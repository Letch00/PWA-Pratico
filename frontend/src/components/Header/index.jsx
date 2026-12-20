import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext"; // ajusta o caminho exato
import styles from "./styles.module.scss";

export default function Header() {
  const { isLogged } = useContext(UsersContext);

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Casa da Memória</h1>

      <div className={styles.rightActions}>
        <span className={styles.subtitle}>Guia digital do museu</span>

        <Link
          to={isLogged ? "/perfil" : "/login"}
          className={isLogged ? styles.btnProfile : styles.btnLogin}
        >
          {isLogged ? "Ver perfil" : "Iniciar sessão"}
        </Link>
      </div>
    </header>
  );
}
