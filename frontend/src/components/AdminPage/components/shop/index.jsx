import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";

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

      <div className="ga-card" style={{ marginBottom: 24 }}>
        <h2>Produtos ({products.length})</h2>

        <p style={{ margin: "14px 0" }}>
          <Link to="/admin/loja/novo" className="ga-primary" style={{ textDecoration: "none", display: "inline-block" }}>
            Novo produto
          </Link>
        </p>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f1efe8", textAlign: "left" }}>
              <th style={{ padding: 12 }}>Nome</th>
              <th style={{ padding: 12 }}>Categoria</th>
              <th style={{ padding: 12 }}>Preço</th>
              <th style={{ padding: 12 }}>Stock</th>
              <th style={{ padding: 12 }}>Estado</th>
              <th style={{ padding: 12 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} style={{ borderBottom: "1px solid #e6e2d8" }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{product.name}</td>
                <td style={{ padding: 12 }}>{product.category}</td>
                <td style={{ padding: 12 }}>{product.price.toFixed(2).replace(".", ",")} €</td>
                <td style={{ padding: 12 }}>{product.stock}</td>
                <td style={{ padding: 12 }}>
                  <span style={{ padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, background: product.published ? "#dcebdc" : "#f5e7c8", color: product.published ? "#1f4d3a" : "#8a6d1f" }}>
                    {product.published ? "Publicado" : "Rascunho"}
                  </span>
                </td>
                <td style={{ padding: 12 }}>
                  <Link to={`/admin/loja/${product._id}`} style={{ color: "#1f4d3a", fontWeight: 600, textDecoration: "none" }}>
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
            {!loading && products.length === 0 && (
              <tr>
                <td colSpan="6" style={{ padding: 20, textAlign: "center", color: "#7a857f" }}>
                  Não existem produtos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="ga-card">
        <h2>Encomendas ({orders.length})</h2>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginTop: 14 }}>
          <thead>
            <tr style={{ background: "#f1efe8", textAlign: "left" }}>
              <th style={{ padding: 12 }}>Cliente</th>
              <th style={{ padding: 12 }}>Artigos</th>
              <th style={{ padding: 12 }}>Total</th>
              <th style={{ padding: 12 }}>Pago</th>
              <th style={{ padding: 12 }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} style={{ borderBottom: "1px solid #e6e2d8" }}>
                <td style={{ padding: 12 }}>
                  <strong>{order.customerName}</strong>
                  <br />
                  <small style={{ color: "#7a857f" }}>{order.customerEmail}</small>
                </td>
                <td style={{ padding: 12 }}>
                  {order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}
                </td>
                <td style={{ padding: 12 }}>{order.total.toFixed(2).replace(".", ",")} €</td>
                <td style={{ padding: 12 }}>{order.paid ? "Sim" : "Não"}</td>
                <td style={{ padding: 12 }}>
                  <select
                    value={order.status}
                    onChange={(e) => changeStatus(order._id, e.target.value)}
                    style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #e6e2d8", background: "#f1efe8" }}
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
                <td colSpan="5" style={{ padding: 20, textAlign: "center", color: "#7a857f" }}>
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