<<<<<<< HEAD

import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
=======
import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
>>>>>>> salvarAlteracoesFRONT
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import styles from "./styles.module.scss";

export default function Header() {
<<<<<<< HEAD
  const { isLogged, setLogin, role } = useContext(UsersContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const canAccessAdmin = ["admin", "gestor"].includes(
    role?.toLowerCase()
  );

  const handleLogout = async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Não foi possível terminar sessão.");
      }

      setLogin(false);
      navigate("/");
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };
=======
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
>>>>>>> salvarAlteracoesFRONT

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Casa da Memória</h1>

      <div className={styles.rightActions}>
        <span className={styles.subtitle}>
          Guia digital do museu
        </span>

<<<<<<< HEAD
        {isLogged ? (
          <>
            {canAccessAdmin && (
              <Link to="/admin" className={styles.btnAdmin}>
                Painel de administração
              </Link>
            )}

            <Link to="/profile" className={styles.btnProfile}>
              Ver perfil
            </Link>

            <button
              type="button"
              className={styles.btnLogout}
              onClick={handleLogout}
              disabled={loading}
            >
              {loading ? "A sair..." : "Terminar sessão"}
            </button>
          </>
        ) : (
          <Link to="/login" className={styles.btnLogin}>
            Iniciar sessão
          </Link>
        )}
=======
        <Link
          to={linkTo}
          className={isLogged ? styles.btnProfile : styles.btnLogin}
        >
          {linkText}
        </Link>
>>>>>>> salvarAlteracoesFRONT
      </div>
    </header>
  );
}
