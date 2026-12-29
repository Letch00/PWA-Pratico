import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../Header";
import styles from "../route/styles.module.scss";
import { apiFetch } from "../../services/api/config";
import { getSessionCredentials } from "../../services/api/visit";

// Lista os desafios dos pontos já visitados.
// Com "pointId" mostra só o desafio desse ponto.
export function ChallengeList({ sessionId, token, pointId }) {
  const [challenges, setChallenges] = useState(null);
  const [results, setResults] = useState({});
  const [totalScore, setTotalScore] = useState(0);
  const [badge, setBadge] = useState(false);
  const [error, setError] = useState("");

  async function request(path, method = "GET", body) {
    const res = await apiFetch(`/visits/${sessionId}${path}`, {
      method,
      headers: { "Content-Type": "application/json", "x-visitor-token": token },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
  }

  useEffect(() => {
    request("/challenges")
      .then((data) => {
        const list = pointId
          ? data.challenges.filter((c) => c.point._id === pointId)
          : data.challenges;

        setChallenges(list);
        setTotalScore(data.totalScore);
        setBadge(data.badges.length > 0);

        // respostas dadas antes (se a página for recarregada)
        const done = {};
        data.answered.forEach((a) => {
          done[a.challenge] = { answer: a.answer, correct: a.correct };
        });
        setResults(done);
      })
      .catch((err) => setError(err.message));
  }, [sessionId, token, pointId]);

  async function answer(challengeId, index) {
    try {
      const data = await request(`/challenges/${challengeId}/answer`, "POST", { answer: index });

      setResults((old) => ({
        ...old,
        [challengeId]: { answer: index, correct: data.correct, correctAnswer: data.correctAnswer },
      }));
      setTotalScore(data.totalScore);
      if (data.badgeAwarded) setBadge(true);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!challenges) return <p>{error || "A carregar as perguntas..."}</p>;
  if (challenges.length === 0) return <p>Ainda não há perguntas para este ponto.</p>;

  return (
    <section>
      <h2>Desafios</h2>
      {error && <p>{error}</p>}

      {challenges.map((c) => {
        const result = results[c._id];

        return (
          <div key={c._id} style={{ marginBottom: 20 }}>
            <h3>{c.point.title}</h3>
            <p>{c.question} ({c.score} pontos)</p>

            {c.options.map((option, index) => (
              <button
                key={index}
                type="button"
                disabled={result !== undefined}
                onClick={() => answer(c._id, index)}
                style={{ display: "block", margin: "6px 0" }}
              >
                {result?.answer === index ? "➜ " : ""}
                {option}
              </button>
            ))}

            {result !== undefined && (
              <p>
                {result.correct ? "Certo!" : "Errado."}
                {!result.correct && result.correctAnswer !== undefined &&
                  ` A resposta certa era: ${c.options[result.correctAnswer]}`}
              </p>
            )}
          </div>
        );
      })}

      <p>Pontuação: {totalScore}</p>
      {badge && <p>🏅 Distinção: concluíste todos os pontos e desafios do percurso!</p>}
    </section>
  );
}

// Página /challenges: todos os desafios dos pontos que já visitaste
export default function Challenges() {
  const [credentials, setCredentials] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getSessionCredentials()
      .then(setCredentials)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className={styles.pageLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.content}>
          <h2 className={styles.title}>Desafios</h2>
          <p className={styles.subtitle}>Responde às perguntas dos pontos que já visitaste.</p>

          {error && <p>{error}</p>}
          {credentials && <ChallengeList {...credentials} />}
        </div>
      </main>
    </div>
  );
}