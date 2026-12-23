
import { useEffect, useState } from "react";

export default function UsersAdmin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null);

  async function getUsers() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/users?limit=100&skip=0", {
        credentials: "include",
      });

      if (!response.ok) throw new Error("Erro ao carregar utilizadores.");

      const data = await response.json();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getUsers();
  }, []);

  async function changeStatus(user) {
    const newStatus = user.status === "active" ? "pending" : "active";

    try {
      setUpdating(user._id);
      setError("");

      const response = await fetch(`/api/users/${user._id}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Não foi possível atualizar o estado.");
      }

      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item._id === user._id
            ? { ...item, status: newStatus }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  }

  async function changeRole(user, newRole) {
    const roles = {
      admin: "Administrador",
      gestor: "Gestor",
      utilizador: "Utilizador",
    };

    try {
      setUpdating(user._id);
      setError("");

      const response = await fetch(`/api/users/${user._id}`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: {
            name: roles[newRole],
            scope: newRole,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Não foi possível alterar a função.");
      }

      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item._id === user._id
            ? {
                ...item,
                role: {
                  name: roles[newRole],
                  scope: newRole,
                },
              }
            : item
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(null);
    }
  }

  function getRole(role) {
    return role?.name || role?.scope || "Utilizador";
  }

  return (
    <main style={{
      padding: "30px",
      background: "#f4f1ea",
      minHeight: "100vh",
      color: "#26352d"
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "25px"
      }}>
        <div>
          <h1 style={{ margin: 0 }}>Utilizadores</h1>
          <p style={{ color: "#777" }}>
            Gerir contas, funções e estados dos utilizadores.
          </p>
        </div>

        <span style={{
          background: "#1f4d3a",
          color: "white",
          padding: "9px 15px",
          borderRadius: "8px"
        }}>
          {users.length} utilizadores
        </span>
      </div>

      {error && (
        <p style={{ color: "#b42318" }}>{error}</p>
      )}

      {loading ? (
        <p>A carregar utilizadores...</p>
      ) : users.length === 0 ? (
        <p>Não existem utilizadores registados.</p>
      ) : (
        <div style={{
          background: "#fffdf8",
          borderRadius: "12px",
          overflowX: "auto",
          padding: "15px"
        }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
          }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #e5e1d8" }}>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Utilizador</th>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Email</th>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Telefone</th>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Função</th>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Alterar função</th>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Estado</th>
                <th style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>Ações</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user._id}
                  style={{ borderBottom: "1px solid #eee" }}
                >
                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>{user.username}</td>
                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>{user.email}</td>
                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>{user.phoneNumber}</td>

                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                    {getRole(user.role)}
                  </td>

                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                    <select
                      value={user.role?.scope || "utilizador"}
                      disabled={updating === user._id}
                      onChange={(e) => changeRole(user, e.target.value)}
                      style={{
                        padding: "8px",
                        borderRadius: "7px",
                        border: "1px solid #ddd",
                        background: "#fff"
                      }}
                    >
                      <option value="admin">Administrador</option>
                      <option value="gestor">Gestor</option>
                      <option value="utilizador">Utilizador</option>
                    </select>
                  </td>

                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                    <span style={{
                      background: user.status === "active" ? "#d9eee0" : "#fff0cc",
                      color: user.status === "active" ? "#21643b" : "#93620a",
                      padding: "6px 10px",
                      borderRadius: "20px",
                      fontSize: "13px"
                    }}>
                      {user.status === "active" ? "Ativa" : "Pendente"}
                    </span>
                  </td>

                  <td style={{ padding: "14px 12px", whiteSpace: "nowrap" }}>
                    <button
                      onClick={() => changeStatus(user)}
                      disabled={updating === user._id}
                      style={{
                        background: user.status === "active" ? "#a33b32" : "#1f4d3a",
                        color: "white",
                        border: "none",
                        borderRadius: "7px",
                        padding: "8px 12px",
                        cursor: "pointer",
                        opacity: updating === user._id ? 0.6 : 1
                      }}
                    >
                      {updating === user._id
                        ? "A atualizar..."
                        : user.status === "active"
                          ? "Desativar"
                          : "Ativar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}