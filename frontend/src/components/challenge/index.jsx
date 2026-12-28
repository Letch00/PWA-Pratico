import { useEffect, useState } from "react";
import { apiFetch } from "../../services/api/config";

// Mostrar só depois de todos os pontos do percurso terem sido visitados
export default function Challenges({ sessionId, token }) {
  const [challenges, setChallenges] = useState(null);
  const [results, setResults] = useState({});
  const [totalScore, setTotalScore] = useState(0);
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
    async function load() {
      try {
        await request("/complete-route", "POST");
        const data = await request("/challenges");
        setChallenges(data.challenges);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [sessionId, token]);

  async function answer(challengeId, index) {
    try {
      const data = await request(`/challenges/${challengeId}/answer`, "POST", { answer: index });
      setResults((old) => ({ ...old, [challengeId]: data.correct }));
      setTotalScore(data.totalScore);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!challenges) return <p>{error || "A carregar as perguntas..."}</p>;
  if (challenges.length === 0) return <p>Este percurso ainda não tem perguntas.</p>;
console.log("sessionId:", sessionId, "token:", token);
  return (
    <section>
      <h2>Perguntas sobre o percurso</h2>
      {error && <p>{error}</p>}

      {challenges.map((c) => (
        <div key={c._id}>
          <h3>{c.point.title}</h3>
          <p>{c.question}</p>
          {c.options.map((option, index) => (
            <button
              key={index}
              disabled={results[c._id] !== undefined}
              onClick={() => answer(c._id, index)}
            >
              {option}
            </button>
          ))}
          {results[c._id] !== undefined && <p>{results[c._id] ? "Certo!" : "Errado."}</p>}
        </div>
      ))}

      <p>Pontuação: {totalScore}</p>
    </section>
  );
}