import { useCallback, useEffect, useState } from "react";
import { api } from "../../api";
import styles from "../shop/styles.module.scss";

const EMPTY = { point: "", question: "", options: ["", "", "", ""], correctAnswer: 0, score: 10, published: false };

export default function ChallengesAdmin() {
  const [list, setList] = useState({ data: [], total: 0, hasMore: false });
  const [points, setPoints] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [published, setPublished] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    const params = new URLSearchParams({ search, published, page, limit: 10 });
    api(`/challenges?${params}`).then(setList).catch((e) => setMessage(e.message));
  }, [search, published, page]);

  useEffect(load, [load]);

  useEffect(() => {
    Promise.all([api("/points?limit=100"), api("/points/backoffice?limit=100")])
      .then(([a, b]) => {
        const all = [...(a.data || []), ...(b.data || [])];
        setPoints([...new Map(all.map((p) => [p._id, p])).values()]);
      })
      .catch((e) => setMessage(e.message));
  }, []);

  const reset = () => {
    setForm(EMPTY);
    setEditing(null);
  };

  const save = async (e) => {
    e.preventDefault();
    // a posição da resposta certa tem de ser ajustada se houver opções vazias
    const right = form.options[form.correctAnswer]?.trim();
    const options = form.options.map((o) => o.trim()).filter(Boolean);
    try {
      await api(editing ? `/challenges/${editing}` : "/challenges", {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({ ...form, options, correctAnswer: right ? options.indexOf(right) : -1, score: Number(form.score) }),
      });
      setMessage("Desafio guardado.");
      reset();
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const edit = (c) => {
    setEditing(c._id);
    setForm({ ...c, point: c.point?._id || "", options: [...c.options, "", "", "", ""].slice(0, 4) });
  };

  const remove = async (id) => {
    if (!window.confirm("Remover este desafio?")) return;
    try {
      await api(`/challenges/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Desafios</h1>
      <p className="ga-muted">Perguntas de escolha múltipla associadas aos pontos de interesse.</p>
      {message && <p className="ga-msg">{message}</p>}

      <form className={`ga-card ${styles.cardSpaced}`} onSubmit={save}>
        <h2>{editing ? "Editar desafio" : "Novo desafio"}</h2>
        <select required aria-label="Ponto de interesse" className="form-select mb-2" value={form.point} onChange={(e) => setForm({ ...form, point: e.target.value })}>
          <option value="">Escolhe o ponto de interesse</option>
          {points.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
        </select>
        <input required aria-label="Pergunta" placeholder="Pergunta" className="form-control mb-2" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
        {form.options.map((option, i) => (
          <div className="input-group mb-2" key={i}>
            <span className="input-group-text">
              <input type="radio" name="correct" aria-label={`Opção ${i + 1} é a correta`} checked={form.correctAnswer === i} onChange={() => setForm({ ...form, correctAnswer: i })} />
            </span>
            <input required={i < 2} aria-label={`Opção ${i + 1}`} placeholder={`Opção ${i + 1}${i > 1 ? " (opcional)" : ""}`} className="form-control" value={option} onChange={(e) => setForm({ ...form, options: form.options.map((o, j) => (j === i ? e.target.value : o)) })} />
          </div>
        ))}
        <label className="d-block mb-2">Pontuação
          <input type="number" min="1" required className="form-control w-auto" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
        </label>
        <label className="d-block mb-3">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Publicado
        </label>
        <button className="btn btn-success me-2">Guardar</button>
        {editing && <button type="button" className="btn btn-outline-secondary" onClick={reset}>Cancelar</button>}
      </form>

      <div className="ga-card">
        <h2>Desafios ({list.total})</h2>
        <div className="d-flex flex-wrap gap-2 mb-3">
          <input type="search" aria-label="Pesquisar" placeholder="Pesquisar pergunta" className="form-control w-auto flex-grow-1" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <select aria-label="Estado" className="form-select w-auto" value={published} onChange={(e) => { setPublished(e.target.value); setPage(1); }}>
            <option value="">Todos os estados</option>
            <option value="true">Publicado</option>
            <option value="false">Rascunho</option>
          </select>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Pergunta</th><th>Ponto</th><th>Pontos</th><th>Estado</th><th>Ações</th></tr></thead>
            <tbody>
              {list.data.map((c) => (
                <tr key={c._id}>
                  <td className={styles.bold}>{c.question}</td>
                  <td>{c.point?.title || "—"}</td>
                  <td>{c.score}</td>
                  <td><span className={`${styles.badge} ${c.published ? styles.published : styles.draft}`}>{c.published ? "Publicado" : "Rascunho"}</span></td>
                  <td>
                    <button type="button" className="btn btn-link btn-sm" onClick={() => edit(c)}>Editar</button>
                    <button type="button" className="btn btn-link btn-sm text-danger" onClick={() => remove(c._id)}>Remover</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="btn btn-outline-secondary btn-sm me-2" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
        <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!list.hasMore} onClick={() => setPage(page + 1)}>Seguinte</button>
      </div>
    </div>
  );
}
