import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { UsersContext } from "../../../../contexts/UsersProvider/UsersContext";
import { api } from "../../api";

// serve para criar (/admin/route/novo) e para editar (/admin/route/:routeId)
export default function RouteEdit() {
  const { routeId } = useParams();
  const isNew = routeId === "novo";
  const navigate = useNavigate();
  const { role } = useContext(UsersContext);

  const [allPoints, setAllPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    estimatedMinutes: 0,
    published: false,
    points: [],
  });

  useEffect(() => {
    const requests = [api("/points/backoffice?limit=100")];
    if (!isNew) requests.push(api(`/routes/backoffice/${routeId}`));

    Promise.all(requests)
      .then(([points, route]) => {
        setAllPoints(points.data || []);

        if (route) {
          setForm({
            name: route.name || "",
            description: route.description || "",
            estimatedMinutes: route.estimatedMinutes || 0,
            published: Boolean(route.published),
            points: Array.isArray(route.points)
              ? route.points.map((point) =>
                  typeof point === "string" ? point : point._id
                )
              : [],
          });
        }
      })
      .catch((error) => setMessage({ ok: false, text: error.message }))
      .finally(() => setLoading(false));
  }, [routeId, isNew]);

  function togglePoint(pointId) {
    setForm((current) => ({
      ...current,
      points: current.points.includes(pointId)
        ? current.points.filter((id) => id !== pointId)
        : [...current.points, pointId],
    }));
  }

  function movePoint(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= form.points.length) return;

    setForm((current) => {
      const updated = [...current.points];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return { ...current, points: updated };
    });
  }

  async function save(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.description.trim()) {
      setMessage({ ok: false, text: "Preencha o nome e a descrição do percurso." });
      return;
    }

    setSaving(true);
    setMessage(null);

    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      estimatedMinutes: Number(form.estimatedMinutes),
      published: role === "utilizador" ? false : form.published,
      points: form.points,
    };

    try {
      if (isNew) {
        await api("/routes", { method: "POST", body: JSON.stringify(body) });
        navigate("/admin/route");
      } else {
        await api(`/routes/${routeId}`, { method: "PUT", body: JSON.stringify(body) });
        setMessage({ ok: true, text: "Alterações guardadas com sucesso." });
      }
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm("Remover este percurso?")) return;

    try {
      await api(`/routes/${routeId}`, { method: "DELETE" });
      navigate("/admin/route");
    } catch (error) {
      setMessage({ ok: false, text: error.message });
    }
  }

  if (loading) return <div className="ga-page">A carregar percurso...</div>;

  const isPublishedForUser = role === "utilizador" && !isNew && form.published;

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>{isNew ? "Novo percurso" : "Editar percurso"}</h1>
      <p className="ga-muted">Defina os dados do percurso e escolha a sequência de pontos de interesse.</p>

      <form className="ga-card" onSubmit={save} style={{ maxWidth: 850 }}>
        <label className="ga-field">
          <span>Nome</span>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </label>

        <label className="ga-field">
          <span>Descrição</span>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </label>

        <label className="ga-field">
          <span>Duração estimada (minutos)</span>
          <input
            type="number"
            min="0"
            value={form.estimatedMinutes}
            onChange={(e) => setForm({ ...form, estimatedMinutes: e.target.value })}
          />
        </label>

        {role !== "utilizador" ? (
          <label className="ga-field">
            <span>Estado</span>
            <select
              value={String(form.published)}
              onChange={(e) => setForm({ ...form, published: e.target.value === "true" })}
            >
              <option value="true">Publicado</option>
              <option value="false">Rascunho</option>
            </select>
          </label>
        ) : (
          <div className="ga-field">
            <span>Estado</span>
            <p style={{ margin: 0, fontSize: 13, color: "#8a6d1f" }}>
              {isPublishedForUser
                ? "Este percurso já está publicado (apenas Gestores ou Administradores podem alterar)."
                : "Guardado como rascunho. Apenas Gestores e Administradores podem publicar."}
            </p>
          </div>
        )}

        <div className="ga-field">
          <span>Pontos de interesse ({form.points.length} escolhidos)</span>
          {allPoints.map((point) => (
            <label
              key={point._id}
              style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, marginBottom: 6 }}
            >
              <input
                type="checkbox"
                style={{ width: "auto" }}
                checked={form.points.includes(point._id)}
                onChange={() => togglePoint(point._id)}
              />
              {point.title}
              {!point.published && <small style={{ color: "#8a6d1f" }}>(rascunho)</small>}
            </label>
          ))}
        </div>

        {form.points.length > 0 && (
          <div className="ga-field">
            <span>Sequência ordenada do percurso</span>
            <ol style={{ margin: "6px 0 0", paddingLeft: 20 }}>
              {form.points.map((pointId, index) => {
                const point = allPoints.find((p) => p._id === pointId);
                return (
                  <li
                    key={pointId}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 13,
                      marginBottom: 6,
                      padding: "4px 8px",
                      background: "#f1efe8",
                      borderRadius: 6,
                    }}
                  >
                    <span>
                      <strong>{index + 1}.</strong> {point ? point.title : pointId}
                    </span>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        type="button"
                        onClick={() => movePoint(index, -1)}
                        disabled={index === 0}
                        title="Mover para cima"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => movePoint(index, 1)}
                        disabled={index === form.points.length - 1}
                        title="Mover para baixo"
                      >
                        ↓
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        <div className="ga-actions">
          {!isPublishedForUser && (
            <button type="submit" className="ga-primary" disabled={saving}>
              {saving ? "A guardar..." : "Guardar"}
            </button>
          )}
          <Link to="/admin/route" className="ga-link" style={{ textDecoration: "none" }}>
            Voltar aos percursos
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
