import { useEffect, useState } from "react";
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

  useEffect(() => {
    Promise.all([api("/products/backoffice?limit=100"), api("/orders?limit=100")])
      .then(([p, o]) => {
        setProducts(p.data || []);
        setOrders(o.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // o gestor muda o estado da encomenda (confirmed -> ready -> delivered)
  async function changeStatus(orderId, status) {
    try {
      const updated = await api(`/orders/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setOrders((current) => current.map((order) => (order._id === orderId ? updated : order)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Loja e encomendas</h1>
      <p className="ga-muted">Gerir os produtos da loja e acompanhar as encomendas.</p>

      {loading && <p className="ga-muted">A carregar...</p>}
      {error && <p className="ga-msg ga-error">{error}</p>}

      <div className={`ga-card ${styles.cardSpaced}`}>
        <h2>Produtos ({products.length})</h2>

        <p className={styles.actionRow}>
          <Link to="/admin/loja/novo" className={`ga-primary ${styles.btnLink}`}>
            Novo produto
          </Link>
        </p>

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
                <td>{product.price.toFixed(2).replace(".", ",")} €</td>
                <td>{product.stock}</td>
                <td>
                  <span className={`${styles.badge} ${product.published ? styles.published : styles.draft}`}>
                    {product.published ? "Publicado" : "Rascunho"}
                  </span>
                </td>
                <td>
                  <Link to={`/admin/loja/${product._id}`} className={styles.editLink}>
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

      <div className="ga-card">
        <h2>Encomendas ({orders.length})</h2>

        <table className={`${styles.table} ${styles.tableTop}`}>
          <thead>
            <tr>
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
                  <strong>{order.customerName}</strong>
                  <br />
                  <small className={styles.mutedSmall}>{order.customerEmail}</small>
                </td>
                <td>
                  {order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}
                </td>
                <td>{order.total.toFixed(2).replace(".", ",")} €</td>
                <td>{order.paid ? "Sim" : "Não"}</td>
                <td>
                  <select
                    className={styles.select}
                    value={order.status}
                    onChange={(e) => changeStatus(order._id, e.target.value)}
                  >
                    {Object.entries(STATUS).map(([value, text]) => (
                      <option key={value} value={value}>{text}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan="5" className={styles.empty}>
                  Ainda não há encomendas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
