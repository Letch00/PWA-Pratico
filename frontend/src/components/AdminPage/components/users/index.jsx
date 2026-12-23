import { useCallback, useContext, useEffect, useState } from "react";
import { UsersContext } from "../../../../contexts/UsersProvider/UsersContext";
import { api } from "../../api";

const PAGE_SIZE = 10;
const ROLES = { admin: "Administrador", gestor: "Gestor", utilizador: "Utilizador" };

export default function UsersAdmin() {
  const { role } = useContext(UsersContext);

  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // neste endpoint o "skip" é o número da página (começa em 0)
  const load = useCallback(() => {
    setLoading(true);
    api(`/users?limit=${PAGE_SIZE}&skip=${page}`)
      .then((response) => {
        setUsers(response.users);
        setHasMore(response.pagination.hasMore);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    if (role === "admin") load();
  }, [role, load]);

  async function approve(userId) {
    try {
      await api(`/users/${userId}/approve`, { method: "PUT" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeRole(userId, scope) {
    try {
      await api(`/users/${userId}`, {
        method: "PUT",
        body: JSON.stringify({ role: { name: ROLES[scope], scope } }),
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!role) return <div className="ga-page">A carregar permissões...</div>;

  if (role !== "admin") {
    return (
      <div className="ga-page">
        <p className="ga-msg ga-error">Só o Administrador pode gerir utilizadores.</p>
      </div>
    );
  }

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Utilizadores</h1>
      <p className="ga-muted">Aprove novas contas e defina as permissões.</p>

      {error && <p className="ga-msg ga-error">{error}</p>}

      <div className="ga-card">
        {loading && <p className="ga-muted">A carregar utilizadores...</p>}

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f1efe8", textAlign: "left" }}>
              <th style={{ padding: 12 }}>Utilizador</th>
              <th style={{ padding: 12 }}>Email</th>
              <th style={{ padding: 12 }}>Telefone</th>
              <th style={{ padding: 12 }}>Permissão</th>
              <th style={{ padding: 12 }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} style={{ borderBottom: "1px solid #e6e2d8" }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{user.username}</td>
                <td style={{ padding: 12 }}>{user.email}</td>
                <td style={{ padding: 12 }}>{user.phoneNumber}</td>
                <td style={{ padding: 12 }}>
                  <select
                    value={user.role?.scope || "utilizador"}
                    onChange={(e) => changeRole(user._id, e.target.value)}
                    style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #e6e2d8", background: "#f1efe8" }}
                  >
                    {Object.entries(ROLES).map(([value, text]) => (
                      <option key={value} value={value}>{text}</option>
                    ))}
                  </select>
                </td>
                <td style={{ padding: 12 }}>
                  {user.status === "pending" ? (
                    <button type="button" className="ga-primary" onClick={() => approve(user._id)}>
                      Aprovar
                    </button>
                  ) : (
                    <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: "#dcebdc", color: "#1f4d3a" }}>
                      Ativa
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(page > 0 || hasMore) && (
          <div className="ga-pager">
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>← Anterior</button>
            <span>Página {page + 1}</span>
            <button type="button" disabled={!hasMore} onClick={() => setPage(page + 1)}>Seguinte →</button>
          </div>
        )}
      </div>
    </div>
  );
}
