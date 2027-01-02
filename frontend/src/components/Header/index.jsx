import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import ThemeToggle from "../ThemeToggle";
import styles from "./styles.module.scss";

export default function Header() {
  const { isLogged, setLogin, role } = useContext(UsersContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [museumName, setMuseumName] = useState("Casa da Memória"); // Valor inicial enquanto carrega

  useEffect(() => {
    fetch("/api/museum")
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao carregar dados do museu");
        return res.json();
      })
      .then((data) => {
        if (data?.name) {
          setMuseumName(data.name);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const normalizedRole = role?.toLowerCase();
  const canAccessAdmin = ["admin", "gestor"].includes(normalizedRole);
  const adminLink = normalizedRole === "utilizador" ? "/admin/points" : "/admin";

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
      <h1 className={styles.title}>{museumName}</h1>

      <div className={styles.rightActions}>
        <span className={styles.subtitle}>
          Guia digital do museu
        </span>

        <ThemeToggle />

        {isLogged ? (
          <>
            {canAccessAdmin && (
              <Link to={adminLink} className={styles.btnAdmin}>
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
