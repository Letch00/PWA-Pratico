import React, { useState, useEffect, useContext } from "react";
import { Link, Navigate } from "react-router-dom";
import isEmpty from "lodash/isEmpty";
import { UsersContext } from "../../contexts/UsersProvider/UsersContext";
import QrRead from "../qrCodeRead/user";
import styles from "./styles.module.scss";

const Login = ({ data }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLogged, setLogged] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [museumName, setMuseumName] = useState("Casa da Memória");
  const [showQRCode, setQrCode] = useState(false);
  const [dataQrCode, setDataQrCode] = useState({});
  const { refreshUser } = useContext(UsersContext);

  useEffect(() => {
    fetch("/api/museum")
      .then((res) => (res.ok ? res.json() : null))
      .then((museum) => {
        if (museum?.name) {
          setMuseumName(museum.name);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const authenticate = (credentials) => {
    setErrorMessage("");

    const body = {
      username: credentials.username || credentials.name,
      password: credentials.password,
      ...(credentials.isQrCode ? { isQrCode: true } : {}),
    };

    return fetch("/api/auth/login", {
      headers: { "Content-Type": "application/json" },
      method: "POST",
      credentials: "include",
      body: JSON.stringify(body),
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
          sessionStorage.setItem(
            "qrLogin",
            JSON.stringify({
              name: body.username,
              password: body.password,
            })
          );
          await refreshUser();
          setLogged(true);
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    authenticate({ username, password });
  };

  useEffect(() => {
    const payload = !isEmpty(dataQrCode) ? dataQrCode : data;
    if (!isEmpty(payload)) {
      authenticate(payload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataQrCode, data]);

  if (isLogged) {
    return <Navigate to="/" />;
  }

  return (
    <div className={styles.pageLayout}>
      <div className={styles.loginCard}>
        <div className={styles.brandColumn}>
          <div className={styles.logo}>
            <span className={styles.logoTop}>MUSEU</span>
            <span className={styles.logoBottom}>{museumName.toUpperCase()}</span>
          </div>

          <div className={styles.brandContent}>
            <p className={styles.eyebrow}>ÁREA RESERVADA</p>
            <h2>Bem-vindo de volta à {museumName}.</h2>
            <p>
              Inicia sessão para aceder ao guia digital, explorar percursos e gerir o teu perfil.
            </p>
          </div>

          <div className={styles.brandFooter}>© 2026 Museu {museumName}</div>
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

          <div className={styles.qrContainer}>
            {showQRCode && <QrRead setDataLogin={setDataQrCode} />}
            <button
              type="button"
              className={styles.qrBtn}
              onClick={() => setQrCode(!showQRCode)}
            >
              Login with Qr Code
            </button>
          </div>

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