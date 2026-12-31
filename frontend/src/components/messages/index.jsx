import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../Header";
import { apiFetch } from "../../services/api/config";
import { getSessionCredentials } from "../../services/api/visit";
import { socketAddListener, socketRemoveListener } from "../../socket/socket";
import styles from "./styles.module.scss";

async function request(options = {}) {
  const { sessionId, token } = await getSessionCredentials();

  const res = await apiFetch(`/messages/session/${sessionId}`, {
    ...options,
    headers: { "Content-Type": "application/json", "x-visitor-token": token },
  });
  const result = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(result.message || "Não foi possível contactar o museu.");

  return result;
}

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const load = useCallback(async () => {
    try {
      setMessages(await request());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();

    socketAddListener("chat_message", load);
    socketAddListener("connect", load); // recupera o que chegou enquanto esteve sem ligação
    return () => {
      socketRemoveListener("chat_message", load);
      socketRemoveListener("connect", load);
    };
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setSending(true);
    try {
      await request({ method: "POST", body: JSON.stringify({ text }) });
      setText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <h2 className={styles.title}>Falar com o museu</h2>
          <p className={styles.subtitle}>
            Envie a sua pergunta à equipa. O histórico fica guardado nesta visita.
          </p>

          <section className={styles.chat}>
            <div className={styles.messages} aria-live="polite">
              {loading && <p>A carregar mensagens...</p>}
              {!loading && !error && !messages.length && <p>Ainda não enviou mensagens.</p>}

              {messages.map((m) => (
                <div
                  key={m._id}
                  className={`${styles.bubble} ${m.author === "visitor" ? styles.mine : ""}`}
                >
                  <small>
                    {m.author === "visitor" ? "Eu" : "Equipa do museu"} ·{" "}
                    {new Date(m.createdAt).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })}
                  </small>
                  <p>{m.text}</p>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {error && <p className={styles.error} role="alert">{error}</p>}

            <form className={styles.form} onSubmit={send}>
              <input
                aria-label="Mensagem"
                placeholder="Escreva a sua mensagem"
                maxLength={1000}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit" disabled={sending || !text.trim()}>
                {sending ? "A enviar..." : "Enviar"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}