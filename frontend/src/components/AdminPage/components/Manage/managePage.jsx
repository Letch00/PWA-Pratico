import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from '../sidebar';
import Header from '../Header';
import styles from './gestaoAdministrativa.module.scss';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000';

const ROLES = [
  { scope: 'admin', name: 'Administrador' },
  { scope: 'gestor', name: 'Gestor' },
  { scope: 'utilizador', name: 'Utilizador' },
];

const USER_FIELDS = [
  { name: 'username', label: 'Nome de utilizador', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phoneNumber', label: 'Telefone', type: 'tel', required: true },
  {
    name: 'role',
    label: 'Permissão',
    type: 'select',
    options: ROLES.map((r) => ({ value: r.scope, label: r.name })),
  },
  {
    name: 'status',
    label: 'Estado',
    type: 'select',
    options: [
      { value: 'active', label: 'Ativo' },
      { value: 'pending', label: 'Pendente de aprovação' },
    ],
  },
];

const ROOM_FIELDS = [
  { name: 'name', label: 'Nome da sala', type: 'text', required: true },
  { name: 'description', label: 'Descrição', type: 'textarea', required: true },
  {
    name: 'available',
    label: 'Estado',
    type: 'select',
    options: [
      { value: 'true', label: 'Disponível' },
      { value: 'false', label: 'Indisponível' },
    ],
  },
];

async function api(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401) throw new Error('Sessão expirada. Faça login novamente.');
    if (res.status === 403) throw new Error('Não tem permissões para esta operação.');
    if (data.code === 11000) throw new Error('Já existe um registo com esse valor.');
    throw new Error(data.message || 'Erro no pedido.');
  }
  return data;
}

function useResource(path, key) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    return api(path)
      .then((res) => {
        setData(res[key] || []);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [path, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}

function EditCard({ prefix, title, subtitle, items, fields, loading, error, onSave }) {
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const selected = items.find((item) => item.id === selectedId) || items[0] || null;
  const selectedKey = selected ? selected.id + JSON.stringify(selected.values) : '';

  // volta a preencher o formulário quando muda o registo selecionado ou os seus dados
  useEffect(() => {
    setForm(selected ? selected.values : {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await onSave(selected.id, form);
      setFeedback({ type: 'ok', text: 'Alterações guardadas.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm(selected ? selected.values : {});
    setFeedback(null);
  };

  return (
    <section className={styles.card}>
      <h3 className={styles.cardTitle}>{title}</h3>
      <p className={styles.cardSubtitle}>{subtitle}</p>

      {loading && <p className={styles.state}>A carregar...</p>}
      {error && <p className={styles.error}>{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className={styles.state}>Sem registos.</p>
      )}

      <ul className={styles.list}>
        {items.map((item) => {
          const active = selected && item.id === selected.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`${styles.listItem} ${active ? styles.listItemActive : ''}`}
                onClick={() => {
                  setSelectedId(item.id);
                  setFeedback(null);
                }}
                aria-pressed={active}
              >
                <span>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <span className={styles.itemSubtitle}>{item.subtitle}</span>
                </span>
                <span className={styles.itemAction}>
                  {active ? 'A editar' : 'Editar →'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {selected && (
        <form className={styles.form} onSubmit={handleSubmit}>
          <h4 className={styles.formTitle}>Editar registo</h4>

          {fields.map((field) => {
            const id = `${prefix}-${field.name}`;
            const value = form[field.name] ?? '';
            return (
              <div className={styles.field} key={field.name}>
                <label htmlFor={id} className={styles.label}>
                  {field.label}
                </label>

                {field.type === 'select' ? (
                  <select
                    id={id}
                    name={field.name}
                    value={value}
                    onChange={handleChange}
                    className={styles.input}
                  >
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    id={id}
                    name={field.name}
                    value={value}
                    onChange={handleChange}
                    required={field.required}
                    rows={3}
                    className={styles.input}
                  />
                ) : (
                  <input
                    id={id}
                    name={field.name}
                    type={field.type}
                    value={value}
                    onChange={handleChange}
                    required={field.required}
                    className={styles.input}
                  />
                )}
              </div>
            );
          })}

          {feedback && (
            <p
              className={feedback.type === 'ok' ? styles.success : styles.error}
              role="status"
            >
              {feedback.text}
            </p>
          )}

          <div className={styles.actions}>
            <button type="submit" className={styles.primaryButton} disabled={saving}>
              {saving ? 'A guardar...' : 'Guardar alterações'}
            </button>
            <button type="button" className={styles.linkButton} onClick={handleCancel}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default function managePage() {
  const users = useResource('/users?limit=100', 'users');
  const rooms = useResource('/rooms?limit=100', 'data');
  const points = useResource('/points/backoffice?limit=100', 'data');

  const roomNames = useMemo(
    () => Object.fromEntries(rooms.data.map((r) => [r._id, r.name])),
    [rooms.data]
  );

  const userItems = useMemo(
    () =>
      users.data.map((u) => ({
        id: u._id,
        title: u.username,
        subtitle: `${u.role?.name || '—'} · ${u.status === 'active' ? 'Ativo' : 'Pendente'}`,
        values: {
          username: u.username || '',
          email: u.email || '',
          phoneNumber: u.phoneNumber || '',
          role: u.role?.scope || 'utilizador',
          status: u.status || 'pending',
        },
      })),
    [users.data]
  );

  const roomItems = useMemo(
    () =>
      rooms.data.map((r) => ({
        id: r._id,
        title: r.name,
        subtitle: r.available ? 'Disponível' : 'Indisponível',
        values: {
          name: r.name || '',
          description: r.description || '',
          available: String(Boolean(r.available)),
        },
      })),
    [rooms.data]
  );

  const pointItems = useMemo(
    () =>
      points.data.map((p) => {
        const roomId = typeof p.room === 'object' && p.room ? p.room._id : p.room;
        return {
          id: p._id,
          title: p.title,
          subtitle: `${roomNames[roomId] || 'Sem sala'} · ${p.category}`,
          values: {
            title: p.title || '',
            description: p.description || '',
            room: roomId || '',
            category: p.category || '',
            image: p.image || '',
            published: String(Boolean(p.published)),
          },
        };
      }),
    [points.data, roomNames]
  );

  const pointFields = useMemo(
    () => [
      { name: 'title', label: 'Título', type: 'text', required: true },
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
      {
        name: 'room',
        label: 'Sala',
        type: 'select',
        options: rooms.data.map((r) => ({ value: r._id, label: r.name })),
      },
      { name: 'category', label: 'Categoria', type: 'text', required: true },
      { name: 'image', label: 'Imagem (URL)', type: 'text' },
      {
        name: 'published',
        label: 'Estado',
        type: 'select',
        options: [
          { value: 'true', label: 'Publicado' },
          { value: 'false', label: 'Rascunho' },
        ],
      },
    ],
    [rooms.data]
  );

  const saveUser = async (id, v) => {
    const role = ROLES.find((r) => r.scope === v.role);
    await api(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        username: v.username,
        email: v.email,
        phoneNumber: v.phoneNumber,
        status: v.status,
        role: { name: role.name, scope: role.scope },
      }),
    });
    await users.reload();
  };

  const saveRoom = async (id, v) => {
    await api(`/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: v.name,
        description: v.description,
        available: v.available === 'true',
      }),
    });
    await rooms.reload();
  };

  const savePoint = async (id, v) => {
    await api(`/points/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: v.title,
        description: v.description,
        room: v.room,
        category: v.category,
        image: v.image,
        published: v.published === 'true',
      }),
    });
    await points.reload();
  };

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <p className={styles.eyebrow}>Área de administração</p>
          <h2 className={styles.title}>Gestão administrativa</h2>
          <p className={styles.subtitle}>
            Edite contas de utilizadores, salas do museu e pontos de interesse.
          </p>

          <div className={styles.cardsGrid}>
            <EditCard
              prefix="user"
              title="Utilizadores"
              subtitle="Contas e permissões"
              items={userItems}
              fields={USER_FIELDS}
              loading={users.loading}
              error={users.error}
              onSave={saveUser}
            />
            <EditCard
              prefix="room"
              title="Salas"
              subtitle="Espaços do museu"
              items={roomItems}
              fields={ROOM_FIELDS}
              loading={rooms.loading}
              error={rooms.error}
              onSave={saveRoom}
            />
            <EditCard
              prefix="point"
              title="Pontos de interesse"
              subtitle="Conteúdos do guia"
              items={pointItems}
              fields={pointFields}
              loading={points.loading}
              error={points.error}
              onSave={savePoint}
            />
          </div>
        </div>
      </main>
    </div>
  );
}