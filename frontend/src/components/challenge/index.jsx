
import { useEffect, useState } from "react";
import { apiFetch } from "../../services/api/config";
import { getSessionCredentials } from "../../services/api/visit";

export default function Challenges({ pointId }) {
  const [challenges, setChallenges] = useState([]);
  const [results, setResults] = useState({});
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
            String(challenge.point?._id) === String(pointId)
        );

        setChallenges(pointChallenges);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [pointId]);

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
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>A carregar desafios...</p>;

  if (error) return <p>{error}</p>;

  if (challenges.length === 0) {
    return <p>Este ponto de interesse não tem desafios.</p>;
  }

  return (
    <section>
      <h2>Desafio deste ponto de interesse</h2>

      {challenges.map((c) => (
        <div key={c._id}>
          <h3>{c.question}</h3>

          {c.options.map((option, index) => (
            <button
              key={index}
              disabled={results[c._id] !== undefined}
              onClick={() => answer(c._id, index)}
            >
              {option}
            </button>
          ))}

          {results[c._id] !== undefined && (
            <p>
              {results[c._id] ? "Certo!" : "Errado."}
            </p>
          )}
        </div>
      ))}

      <p>Pontuação: {totalScore}</p>
    </section>
  );
}
