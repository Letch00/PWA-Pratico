import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../api";
import { socketAddListener, socketRemoveListener } from "../../../../socket/socket";
import "./styles.module.scss";

const code = (session) => `Visitante #${String(session).slice(-6).toUpperCase()}`;
const when = (date) =>
  new Date(date).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" });

export default function MessagesAdmin() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("conversa");

  const [conversations, setConversations] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const current = useRef(selected);
  current.current = selected;

  const load = useCallback(async () => {
    try {
      // primeiro a conversa aberta (fica lida), depois a lista
      if (selected) {
        const result = await api(`/messages/${selected}`);
        if (current.current !== selected) return; // entretanto abriu outra
        setMessages(result);
      }

      const list = await api(`/messages?page=${page}&limit=20`);
      setConversations(list.data);
      setPagination(list.pagination);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [selected, page]);

  useEffect(() => {
    load();

    socketAddListener("chat_message", load);
    socketAddListener("connect", load);
    return () => {
      socketRemoveListener("chat_message", load);
      socketRemoveListener("connect", load);
    };
  }, [load]);

  useEffect(() => {
    setMessages([]);
    setText("");
  }, [selected]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function reply(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setSending(true);
    try {
      await api(`/messages/${selected}`, { method: "POST", body: JSON.stringify({ text }) });
      setText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="ga-page">
      <p className="ga-eyebrow">Área de administração</p>
      <h1>Mensagens</h1>
      <p className="ga-muted">Responda às perguntas dos visitantes.</p>

      {error && <p className="ga-msg ga-error" role="alert">{error}</p>}

      <div className="chat-grid">
        <section className="ga-card">
          <h2>Conversas</h2>

          {!conversations.length && <p className="ga-muted">Sem mensagens.</p>}

          <ul className="ga-list chat-list">
            {conversations.map((c) => (
              <li key={c.session}>
                <button
                  type="button"
                  className={`ga-row ${c.session === selected ? "ga-active" : ""}`}
                  onClick={() => setParams({ conversa: c.session })}
                >
                  <span className="chat-summary">
                    <strong>{code(c.session)}</strong>
                    <small>{c.lastAuthor === "staff" ? "Equipa: " : ""}{c.lastText}</small>
                    <small>{when(c.lastAt)}</small>
                  </span>
                  {c.unread > 0 && <em>{c.unread} por ler</em>}
                </button>
              </li>
            ))}
          </ul>

          {pagination.total > pagination.pageSize && (
            <div className="ga-pager">
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
              <span>Página {page}</span>
              <button type="button" disabled={!pagination.hasMore} onClick={() => setPage(page + 1)}>Seguinte</button>
            </div>
          )}
        </section>

        <section className="ga-card">
          <h2>{selected ? code(selected) : "Escolha uma conversa"}</h2>

          {selected && (
            <>
              <div className="chat-messages" aria-live="polite">
                {messages.map((m) => (
                  <div key={m._id} className={`chat-bubble ${m.author === "staff" ? "is-mine" : ""}`}>
                    <small>
                      {m.author === "staff" ? m.user?.username || "Equipa" : "Visitante"} · {when(m.createdAt)}
                    </small>
                    <p>{m.text}</p>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              <form className="chat-form" onSubmit={reply}>
                <input
                  aria-label="Resposta"
                  placeholder="Escreva a resposta"
                  maxLength={1000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button type="submit" className="ga-primary" disabled={sending || !text.trim()}>
                  {sending ? "A enviar..." : "Responder"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}