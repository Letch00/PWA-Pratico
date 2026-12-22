import React, { useState, useContext } from "react";
import { Link, Navigate } from "react-router-dom";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext"; // ajusta o caminho se necessário
import styles from "./styles.module.scss";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLogged, setLogged] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { setLogin, refreshUser } = useContext(UsersContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");

    fetch("/api/auth/login", {
      headers: { "Content-Type": "application/json" },
      method: "POST",
      credentials: "include", // O browser guarda o cookie HttpOnly enviado pelo backend
      body: JSON.stringify({ username, password }),
    })
      .then(async (r) => {
        const text = await r.text();
        let response = {};
        try {
          response = text ? JSON.parse(text) : {};
        } catch {
          response = { message: text };
        }

        if (!r.ok || !response.auth) {
          throw new Error(response.message || "Erro ao iniciar sessão");
        }
        return response;
      })
      .then(async (response) => {
        if (response.auth) {
          await refreshUser();
          setLogged(true);
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
      });
  };

  if (isLogged) {
    return <Navigate to="/" />;
  }

  return (
    <div className={styles.pageLayout}>
      <div className={styles.loginCard}>
        <div className={styles.brandColumn}>
          <div className={styles.logo}>
            <span className={styles.logoTop}>MUSEU</span>
            <span className={styles.logoBottom}>CASA DA MEMÓRIA</span>
          </div>

          <div className={styles.brandContent}>
            <p className={styles.eyebrow}>ÁREA RESERVADA</p>
            <h2>Bem-vindo de volta à Casa da Memória.</h2>
            <p>
              Inicia sessão para aceder ao guia digital, explorar percursos e gerir o teu perfil.
            </p>
          </div>

          <div className={styles.brandFooter}>© 2026 Museu Casa da Memória</div>
        </div>

        <div className={styles.formColumn}>
          <div className={styles.formHeader}>
            <h1 className={styles.title}>Iniciar Sessão</h1>
            <p className={styles.subtitle}>Introduz os teus dados para continuar</p>
          </div>

          {errorMessage && <div className={styles.errorAlert}>{errorMessage}</div>}

          <form className={styles.loginForm} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label htmlFor="username">Nome de utilizador</label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ex: joaosilva"
                autoComplete="username"
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="password">Palavra-passe</label>
              </div>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn}>
              Entrar
            </button>
          </form>

          <div className={styles.registerBox}>
            <span>Ainda não tens conta?</span>
            <Link to="/registar" className={styles.link}>
              Criar conta →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;