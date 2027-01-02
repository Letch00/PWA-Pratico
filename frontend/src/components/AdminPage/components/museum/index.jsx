import FileUpload from "../../../FileUpload";
import { useEffect, useState } from "react";
import { api } from "../../api";

export default function MuseumAdmin() {
  const [museumId, setMuseumId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", hourAvailable: "", image: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api("/museum")
      .then((museum) => {
        setMuseumId(museum._id);
        setForm({
          name: museum.name, description: museum.description,
          hourAvailable: museum.hourAvailable, image: museum.image,
          email: museum.contacts.email, phone: museum.contacts.phone,
        });
      })
      .catch(() => setMessage({ ok: false, text: "Ainda não há dados do museu. Preencha para criar." }))
      .finally(() => setLoading(false));
  }, []);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const body = {
      name: form.name, description: form.description,
      hourAvailable: form.hourAvailable, image: form.image,
      contacts: { email: form.email, phone: Number(form.phone) },
    };

    try {
      if (museumId) {
        await api(`/museum/${museumId}`, { method: "PUT", body: JSON.stringify(body) });
      } else {
        const created = await api("/museum", { method: "POST", body: JSON.stringify(body) });
        setMuseumId(created.museum._id);
      }
      setMessage({ ok: true, text: "Dados do museu guardados." });
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="ga-page">A carregar museu...</div>;

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Museu</h1>
      <p className="ga-muted">Nome, descrição, horário, contactos e imagem de apresentação.</p>

      <form className="ga-card" onSubmit={save} style={{ maxWidth: 850 }}>
        <label className="ga-field"><span>Nome</span>
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label className="ga-field"><span>Descrição</span>
          <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
        <label className="ga-field"><span>Horário</span>
          <input type="text" value={form.hourAvailable} onChange={(e) => setForm({ ...form, hourAvailable: e.target.value })} required /></label>
        <label className="ga-field"><span>Imagem (URL)</span>
          <input type="text" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} required /></label>
          <FileUpload label="Carregar imagem" onUpload={(url) => setForm((f) => ({ ...f, image: url }))} />
        <label className="ga-field"><span>Email</span>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label className="ga-field"><span>Telefone</span>
          <input type="number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></label>

        <div className="ga-actions">
          <button type="submit" className="ga-primary" disabled={saving}>{saving ? "A guardar..." : "Guardar"}</button>
        </div>

        {message && <p className={message.ok ? "ga-msg" : "ga-msg ga-error"}>{message.text}</p>}
      </form>
    </div>
  );
}