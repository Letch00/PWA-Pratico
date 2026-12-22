import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import styles from "./styles.module.scss";

export default function Header() {
  const { isLogged } = useContext(UsersContext);
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (!isLogged) {
      setRole(null);
      return;
    }

    fetch("/api/users/perfil", {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((r) => {
        const scope = r?.data?.role?.scope;
        setRole(scope ? String(scope).toLowerCase() : null);
      })
      .catch(() => setRole(null));
  }, [isLogged]);

  const isAdmin = role === "admin";
  const isGestor = role === "gestor";
  const canManage = isLogged && (isAdmin || isGestor);

  // Define o caminho e texto do botão
  let linkTo = "/login";
  let linkText = "Iniciar sessão";

  if (canManage) {
    linkTo = "/admin"; // Altere se a rota da sua ManagePage for outra (ex: "/manage" ou "/admin")
    linkText = "Gerir";
  } else if (isLogged) {
    linkTo = "/profile";
    linkText = "Ver perfil";
  }

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Casa da Memória</h1>

      <div className={styles.rightActions}>
        <span className={styles.subtitle}>Guia digital do museu</span>

        <Link
          to={linkTo}
          className={isLogged ? styles.btnProfile : styles.btnLogin}
        >
          {linkText}
        </Link>
      </div>
    </header>
  );
}
