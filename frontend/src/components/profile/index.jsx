import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { UsersContext } from '../../contexts/UsersProvider/UsersContext';
import Sidebar from '../sidebar';
import Header from '../Header';
import Qrcode from '../qrCodeCreate';
import styles from './styles.module.scss';

export default function ProfilePage() {
  const { isLogged } = useContext(UsersContext);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrUser, setQrUser] = useState({ name: '', password: '' });
  const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePassword = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (form.newPassword !== form.confirmPassword) {
      setFeedback({ ok: false, text: 'A confirmação não é igual à nova palavra-passe.' });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/users/perfil/password', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Não foi possível alterar a palavra-passe');
      }

      // o QR de login leva a password, por isso tem de ser atualizado
      const newQrUser = { name: user.username, password: form.newPassword };
      sessionStorage.setItem('qrLogin', JSON.stringify(newQrUser));
      setQrUser(newQrUser);

      setForm(emptyForm);
      setShowPassword(false);
      setFeedback({ ok: true, text: 'Palavra-passe alterada com sucesso.' });
    } catch (err) {
      setFeedback({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!isLogged) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          throw new Error(data.message || 'Erro ao carregar o perfil');
        }
        return data;
      })
      .then((data) => {
        setUser(data.user);

        try {
          const saved = sessionStorage.getItem('qrLogin');
          if (saved) {
            const parsed = JSON.parse(saved);
            setQrUser({
              name: parsed.name || data.user?.username || '',
              password: parsed.password || '',
            });
          } else if (data.user?.username) {
            setQrUser({ name: data.user.username, password: '' });
          }
        } catch {
          if (data.user?.username) {
            setQrUser({ name: data.user.username, password: '' });
          }
        }
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isLogged]);

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>ÁREA PESSOAL</span>
          <h2 className={styles.pageTitle}>O meu perfil</h2>
          <p className={styles.pageSubtitle}>
            Consulte os dados da sua conta.
          </p>
        </div>

        {!isLogged ? (
          <section className={styles.profileCard}>
            <h3 className={styles.userName}>Acesso restrito</h3>
            <p className={styles.userSub}>
              Precisa de iniciar sessão para consultar os dados do seu perfil.
            </p>
            <Link to="/login" className={styles.btnEdit}>
              Iniciar sessão
            </Link>
          </section>
        ) : (
          <>
            {loading && <p>A carregar dados do perfil...</p>}

            {error && <div className={styles.errorAlert}>{error}</div>}

            {!loading && !error && user && (
              <section className={styles.profileCard}>
                <span className={styles.roleBadge}>
                  {user.role?.name || 'Utilizador'}
                </span>
                <h3 className={styles.userName}>{user.username}</h3>
                <p className={styles.userSub}>Dados pessoais</p>

                <div className={styles.fields}>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Nome de utilizador (username)</span>
                    <span className={styles.fieldValue}>{user.username}</span>
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Email</span>
                    <span className={styles.fieldValue}>{user.email}</span>
                  </div>
                  <div className={styles.fieldRow}>
                    <span className={styles.fieldLabel}>Telefone</span>
                    <span className={styles.fieldValue}>{user.phoneNumber}</span>
                  </div>
                </div>

                {feedback && (
                  <p className={feedback.ok ? styles.successAlert : styles.errorAlert}>
                    {feedback.text}
                  </p>
                )}

                {showPassword && (
                  <form className={styles.fields} onSubmit={handlePassword}>
                    <label className={styles.fieldRow}>
                      <span className={styles.fieldLabel}>Palavra-passe atual</span>
                      <input
                        type="password"
                        name="currentPassword"
                        className={styles.input}
                        value={form.currentPassword}
                        onChange={handleChange}
                        autoComplete="current-password"
                        required
                      />
                    </label>
                    <label className={styles.fieldRow}>
                      <span className={styles.fieldLabel}>Nova palavra-passe</span>
                      <input
                        type="password"
                        name="newPassword"
                        className={styles.input}
                        value={form.newPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        minLength={6}
                        required
                      />
                    </label>
                    <label className={styles.fieldRow}>
                      <span className={styles.fieldLabel}>Confirmar nova palavra-passe</span>
                      <input
                        type="password"
                        name="confirmPassword"
                        className={styles.input}
                        value={form.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        required
                      />
                    </label>
                    <button type="submit" className={styles.btnEdit} disabled={saving}>
                      {saving ? 'A guardar...' : 'Guardar palavra-passe'}
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  className={styles.btnEdit}
                  onClick={() => {
                    setShowPassword(!showPassword);
                    setForm(emptyForm);
                    setFeedback(null);
                  }}
                >
                  {showPassword ? 'Cancelar' : 'Alterar palavra-passe'}
                </button>

                <div className={styles.qrCodeContainer}>
                  <h2>Qr code to login</h2>
                  {qrUser.password ? (
                    <Qrcode user={qrUser} />
                  ) : (
                    <p className={styles.userSub}>
                      Volta a iniciar sessão para gerar o código QR desta conta.
                    </p>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}