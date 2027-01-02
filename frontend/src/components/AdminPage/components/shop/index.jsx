
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import styles from "./styles.module.scss";

const STATUS = {
  confirmed: "Confirmada",
  ready: "Pronta p/ levantamento",
  delivered: "Entregue",
};

export default function ShopAdmin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ limit: "100" });

      if (status) params.set("status", status);
      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const [p, o] = await Promise.all([
        api("/products/backoffice?limit=100"),
        api(`/orders?${params.toString()}`),
      ]);

      setProducts(p.data || []);
      setOrders(o.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, from, to]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function changeStatus(orderId, newStatus) {
    try {
      await api(`/orders/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>

      <h1>Loja e encomendas</h1>

      <p className="ga-muted">
        Gerir os produtos da loja e acompanhar as encomendas.
      </p>

      {error && <p className="ga-msg ga-error">{error}</p>}

      <div className={`ga-card ${styles.cardSpaced}`}>
        <h2>Produtos ({products.length})</h2>

        <p className={styles.actionRow}>
          <Link
            to="/admin/shop/new"
            className={`ga-primary ${styles.btnLink}`}
          >
            Novo produto
          </Link>
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Stock</th>
                <th>Estado</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td className={styles.bold}>{product.name}</td>
                  <td>{product.category}</td>
                  <td>
                    {Number(product.price).toFixed(2).replace(".", ",")} €
                  </td>
                  <td>{product.stock}</td>
                  <td>
                    <span
                      className={`${styles.badge} ${product.published
                          ? styles.published
                          : styles.draft
                        }`}
                    >
                      {product.published ? "Publicado" : "Rascunho"}
                    </span>
                  </td>
                  <td>
                    <Link
                      to={`/admin/shop/${product._id}`}
                      className={styles.editLink}
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}

              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan="6" className={styles.empty}>
                    Não existem produtos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ga-card">
        <div className={styles.ordersHeading}>
          <div>
            <h2>Encomendas ({orders.length})</h2>
            <p className="ga-muted">
              Filtra por estado e data de criação.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={loadData}
          >
            Atualizar
          </button>
        </div>

        <div className="d-flex flex-wrap align-items-end gap-3 mb-2">
          <label>
            Estado
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Todos</option>

              {Object.entries(STATUS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Desde
            <input
              type="date"
              className="form-control"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>

          <label>
            Até
            <input
              type="date"
              className="form-control"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              setStatus("");
              setFrom("");
              setTo("");
            }}
          >
            Limpar filtros
          </button>
        </div>

        {loading && <p>A carregar encomendas...</p>}

        <div className={styles.tableWrap}>
          <table className={`${styles.table} ${styles.tableTop}`}>
            <thead>
              <tr>
                <th>Data</th>
                <th>Cliente</th>
                <th>Artigos</th>
                <th>Total</th>
                <th>Pago</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString("pt-PT")
                      : "—"}
                  </td>

                  <td>
                    <strong>{order.customerName}</strong>
                    <br />
                    <small className={styles.mutedSmall}>
                      {order.customerEmail}
                    </small>
                  </td>

                  <td>
                    {order.items
                      .map((item) => `${item.quantity} × ${item.name}`)
                      .join(", ")}
                  </td>

                  <td>
                    {Number(order.total).toFixed(2).replace(".", ",")} €
                  </td>

                  <td>{order.paid ? "Sim" : "Não"}</td>

                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={order.status}
                      onChange={(e) =>
                        changeStatus(order._id, e.target.value)
                      }
                    >
                      {Object.entries(STATUS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}

              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan="6" className={styles.empty}>
                    Não existem encomendas para estes filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
