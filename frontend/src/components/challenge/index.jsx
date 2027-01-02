
import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../Header";
import layout from "../HomePage/styles.module.scss";
import styles from "./styles.module.scss";
import { apiFetch } from "../../services/api/config";
import { getSessionCredentials } from "../../services/api/visit";

export default function Challenges({ pointId }) {
  const [challenges, setChallenges] = useState([]);
  const [results, setResults] = useState({});
  const [routes, setRoutes] = useState([]);
  const [chosen, setChosen] = useState({});
  const [version, setVersion] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [credentials, setCredentials] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const { sessionId, token } = await getSessionCredentials();

        setCredentials({ sessionId, token });

        const res = await apiFetch(
          `/visits/${sessionId}/challenges`,
          {
            headers: {
              "x-visitor-token": token
            }
          }
        );

        const data = await res.json();

        if (!res.ok) throw new Error(data.message);

        // Mostrar apenas os desafios deste ponto
        const pointChallenges = data.challenges.filter(
          (challenge) =>
            // sem pointId (página /challenges) mostra todos os desbloqueados
            !pointId || String(challenge.point?._id) === String(pointId)
        );

        setChallenges(pointChallenges);
        // recupera as respostas e a pontuação depois de atualizar a página
        setResults(Object.fromEntries((data.answered || []).map((a) => [a.challenge, a.correct])));
        setTotalScore(data.totalScore || 0);
        setChosen(Object.fromEntries((data.answered || []).map((a) => [a.challenge, a.answer])));
        setRoutes(data.routes || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [pointId, version]);

  async function answer(challengeId, index) {
    try {
      const { sessionId, token } = credentials;

      const res = await apiFetch(
        `/visits/${sessionId}/challenges/${challengeId}/answer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-visitor-token": token
          },
          body: JSON.stringify({ answer: index })
        }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setResults((old) => ({
        ...old,
        [challengeId]: data.correct
      }));

      setTotalScore(data.totalScore);
      setChosen((old) => ({ ...old, [challengeId]: index }));
      // volta a pedir os dados para atualizar a distinção do percurso
      setVersion((v) => v + 1);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  const card = (c) => {
    const done = results[c._id] !== undefined;
    return (
      <article key={c._id} className={styles.card}>
        <span className={styles.meta}>{c.point?.title} · {c.score} pontos</span>
        <h4 className={styles.question}>{c.question}</h4>
        <div className={styles.options}>
          {c.options.map((option, index) => (
            <button
              key={index}
              type="button"
              disabled={done}
              onClick={() => answer(c._id, index)}
              className={`${styles.option} ${done && chosen[c._id] === index ? (results[c._id] ? styles.right : styles.wrong) : ""}`}
            >
              {option}
            </button>
          ))}
        </div>
        {done && <p className={styles.result}>{results[c._id] ? "✅ Certo!" : "❌ Errado."}</p>}
      </article>
    );
  };

  const message = loading && !challenges.length ? "A carregar desafios..."
    : error || (challenges.length ? "" : pointId
      ? "Este ponto de interesse não tem desafios."
      : "Ainda não há desafios: começa um percurso e marca um ponto como visitado.");

  // na página de um ponto mostra só os desafios desse ponto
  if (pointId) {
    return (
      <section className={styles.list}>
        <h2>Desafio deste ponto</h2>
        {message && <p>{message}</p>}
        {challenges.map(card)}
        <p className={styles.score}>Pontuação total: {totalScore}</p>
      </section>
    );
  }

  return (
    <div className={layout.museumLayout}>
      <Sidebar />
      <main className={layout.mainContent}>
        <Header />
        <section className={styles.list}>
          <h2>Os teus desafios</h2>
          <p className={styles.score}>Pontuação total: {totalScore}</p>
          {message && <p>{message}</p>}
          {routes.map((route) => {
            const own = challenges.filter((c) => route.points.includes(c.point?._id));
            if (!own.length) return null;
            const answered = own.filter((c) => results[c._id] !== undefined).length;
            return (
              <div key={route._id} className={styles.route}>
                <h3>{route.name}</h3>
                <p className={styles.meta}>{answered} de {route.totalChallenges} desafios respondidos</p>
                <progress className={styles.progress} value={answered} max={route.totalChallenges} />
                {route.badge && <p className={styles.badge}>🏅 Percurso concluído</p>}
                {own.map(card)}
              </div>
            );
          })}
          {/* desafios de pontos que não estão em nenhum percurso */}
          {challenges.filter((c) => !routes.some((r) => r.points.includes(c.point?._id))).map(card)}
        </section>
      </main>
    </div>
  );
}
