import FileUpload from "../../../FileUpload";
import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { UsersContext } from "../../../../contexts/UsersProvider/UsersContext";
import { api } from "../../api";

// serve para criar (/admin/shop/new) e para editar (/admin/shop/:productId)
export default function ShopEdit() {
  const { productId } = useParams();
  const isNew = productId === "new";
  const navigate = useNavigate();
  const { role } = useContext(UsersContext);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    image: "",
    price: 0,
    stock: 0,
    published: false,
  });

  useEffect(() => {
    if (isNew) return;

    api(`/products/backoffice/${productId}`)
      .then((product) =>
        setForm({
          name: product.name || "",
          description: product.description || "",
          category: product.category || "",
          image: product.image || "",
          price: product.price,
          stock: product.stock,
          published: Boolean(product.published),
        })
      )
      .catch((error) => setMessage({ ok: false, text: error.message }))
      .finally(() => setLoading(false));
  }, [productId, isNew]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const body = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      if (isNew) {
        await api("/products", { method: "POST", body: JSON.stringify(body) });
        navigate("/admin/shop");
      } else {
        await api(`/products/${productId}`, { method: "PUT", body: JSON.stringify(body) });
        navigate("/admin/shop");
      }
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm("Remover este produto?")) return;

    try {
      await api(`/products/${productId}`, { method: "DELETE" });
      navigate("/admin/shop");
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    }
  }

  if (loading) return <div className="ga-page">A carregar produto...</div>;

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>{isNew ? "Novo produto" : "Editar produto"}</h1>
      <p className="ga-muted">Só os produtos publicados aparecem na loja.</p>

      <form className="ga-card" onSubmit={save} style={{ maxWidth: 850 }}>
        <label className="ga-field">
          <span>Nome</span>
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>

        <label className="ga-field">
          <span>Descrição</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        </label>

        <label className="ga-field">
          <span>Categoria</span>
          <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
        </label>

        <label className="ga-field">
          <span>Imagem (URL)</span>
          <input type="text" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        </label>
          <FileUpload label="Carregar imagem" onUpload={(url) => setForm((f) => ({ ...f, image: url }))} />

        <label className="ga-field">
          <span>Preço (€)</span>
          <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        </label>

        <label className="ga-field">
          <span>Stock</span>
          <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
        </label>

        <label className="ga-field">
          <span>Estado</span>
          <select value={String(form.published)} onChange={(e) => setForm({ ...form, published: e.target.value === "true" })}>
            <option value="true">Publicado</option>
            <option value="false">Rascunho</option>
          </select>
        </label>

        <div className="ga-actions">
          <button type="submit" className="ga-primary" disabled={saving}>
            {saving ? "A guardar..." : "Guardar"}
          </button>
          <Link to="/admin/shop" className="ga-link" style={{ textDecoration: "none" }}>
            Voltar à loja
          </Link>
          {!isNew && role === "admin" && (
            <button type="button" className="ga-link" style={{ color: "#b3261e" }} onClick={remove}>
              Remover
            </button>
          )}
        </div>

        {message && (
          <p className={message.ok ? "ga-msg" : "ga-msg ga-error"}>{message.text}</p>
        )}
      </form>
    </div>
  );
}