
import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import styles from "./styles.module.scss";

export default function Header() {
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

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Casa da Memória</h1>

      <div className={styles.rightActions}>
        <span className={styles.subtitle}>
          Guia digital do museu
        </span>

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
      </div>
    </header>
  );
}
