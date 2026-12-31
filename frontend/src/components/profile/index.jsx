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

                <button className={styles.btnEdit}>Editar perfil</button>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}