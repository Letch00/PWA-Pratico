import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "../LoginForm/styles.module.scss";

const RegisterPage = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erro ao criar conta."
        );
      }

      setSuccess(true);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageLayout}>
      <div className={styles.loginCard}>

        {/* COLUNA ESQUERDA */}
        <div className={styles.brandColumn}>
          <div className={styles.logo}>
            <span className={styles.logoTop}>MUSEU</span>
            <span className={styles.logoBottom}>
              CASA DA MEMÓRIA
            </span>
          </div>

          <div className={styles.brandContent}>
            <p className={styles.eyebrow}>NOVO UTILIZADOR</p>

            <h2>
              Faz parte da Casa da Memória.
            </h2>

            <p>
              Cria a tua conta para explorares o guia
              digital, os percursos e todas as funcionalidades.
            </p>
          </div>

          <div className={styles.brandFooter}>
            © 2026 Museu Casa da Memória
          </div>
        </div>

        {/* COLUNA DIREITA */}
        <div className={styles.formColumn}>

          <div className={styles.formHeader}>
            <h1 className={styles.title}>
              Criar Conta
            </h1>

            <p className={styles.subtitle}>
              Preenche os teus dados para te registares
            </p>
          </div>

          {errorMessage && (
            <div className={styles.errorAlert}>
              {errorMessage}
            </div>
          )}

          {success ? (
            <div>
              <h3>Registo efetuado!</h3>

              <p>
                A tua conta foi criada com sucesso.
                Aguarda que o administrador aprove o teu registo.
              </p>

              <Link to="/login" className={styles.link}>
                Voltar ao login
              </Link>
            </div>
          ) : (

            <form
              className={styles.loginForm}
              onSubmit={handleSubmit}
            >

              <div className={styles.inputGroup}>
                <label htmlFor="username">
                  Nome de utilizador
                </label>

                <input
                  type="text"
                  id="username"
                  name="username"
                  placeholder="ex: joaosilva"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="email">
                  Email
                </label>

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="exemplo@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="phoneNumber">
                  Número de telefone
                </label>

                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  placeholder="912345678"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="password">
                  Palavra-passe
                </label>

                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  minLength={4}
                  required
                />
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading}
              >
                {loading ? "A criar conta..." : "Registar"}
              </button>

            </form>
          )}

          <div className={styles.registerBox}>
            <span>Já tens conta?</span>

            <Link to="/login" className={styles.link}>
              Iniciar sessão →
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RegisterPage;