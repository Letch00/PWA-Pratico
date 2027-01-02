
import { useContext, useEffect, useState } from "react";
import { UsersContext } from "../../../../contexts/UsersProvider/UsersContext";
import { apiFetch } from "../../../../services/api/config";
import styles from "./styles.module.scss";

export default function RatingsAdmin() {
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(null);
    const { role } = useContext(UsersContext);

    async function getRatings() {
        try {
            setLoading(true);
            setError("");

            const response = await apiFetch("/ratings?limit=100");

            if (!response.ok) {
                throw new Error("Erro ao carregar avaliações.");
            }

            const result = await response.json();
            setRatings(result.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getRatings();
    }, []);

    async function deleteRating(id) {
        if (!window.confirm("Tens a certeza que queres apagar esta avaliação?")) {
            return;
        }

        try {
            setDeleting(id);
            setError("");

            const response = await apiFetch(`/ratings/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Não foi possível eliminar a avaliação.");
            }

            setRatings(current =>
                current.filter(rating => rating._id !== id)
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setDeleting(null);
        }
    }

    function Stars({ value }) {
        const score = Math.max(0, Math.min(5, Number(value) || 0));

        return (
            <span className={styles.ratingStars}>
                {"★".repeat(score)}
                <span className={styles.emptyStars}>
                    {"★".repeat(5 - score)}
                </span>
            </span>
        );
    }

    const average = ratings.length
        ? (
            ratings.reduce(
                (sum, item) => sum + (Number(item.score) || 0),
                0
            ) / ratings.length
        ).toFixed(1)
        : "0.0";

    return (
        <main className={styles.ratingsAdmin}>

            <div className={styles.ratingsHeader}>
                <div>
                    <h1>Avaliações</h1>
                    <p>Consultar e gerir as avaliações dos visitantes.</p>
                </div>

                <button
                    className={styles.ratingsRefresh}
                    onClick={getRatings}
                    disabled={loading}
                >
                    {loading ? "A atualizar..." : "Atualizar"}
                </button>
            </div>

            <div className={styles.ratingsStats}>

                <div className={styles.ratingStat}>
                    <span>Total de avaliações</span>
                    <strong>{ratings.length}</strong>
                </div>

                <div className={styles.ratingStat}>
                    <span>Média global</span>
                    <strong>{average} / 5</strong>
                </div>

                <div className={styles.ratingStat}>
                    <span>Avaliações de 5 estrelas</span>
                    <strong>
                        {ratings.filter(r => Number(r.score) === 5).length}
                    </strong>
                </div>

            </div>

            {error && (
                <p className={styles.ratingsError}>{error}</p>
            )}

            {loading ? (
                <p>A carregar avaliações...</p>
            ) : ratings.length === 0 ? (
                <div className={styles.ratingsEmpty}>
                    Ainda não existem avaliações.
                </div>
            ) : (

                <div className={styles.ratingsTableContainer}>
                    <table className={styles.ratingsTable}>

                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Classificação global</th>
                                <th>Clareza</th>
                                <th>Comentário</th>
                                {role === "admin" && <th>Ações</th>}
                            </tr>
                        </thead>

                        <tbody>
                            {ratings.map(rating => (
                                <tr key={rating._id}>

                                    <td>
                                        {rating.createdAt
                                            ? new Date(rating.createdAt).toLocaleDateString("pt-PT")
                                            : "—"}
                                    </td>

                                    <td>
                                        <Stars value={rating.score} />
                                        <span className={styles.ratingNumber}>
                                            {rating.score ?? "—"}/5
                                        </span>
                                    </td>

                                    <td>
                                        <Stars value={rating.clarityRating} />
                                        <span className={styles.ratingNumber}>
                                            {rating.clarityRating ?? "—"}/5
                                        </span>
                                    </td>

                                    <td className={styles.ratingComment}>
                                        {rating.message || "Sem comentário"}
                                    </td>

                                    {role === "admin" && (
                                        <td>
                                            <button
                                                className={styles.ratingDelete}
                                                onClick={() => deleteRating(rating._id)}
                                                disabled={deleting === rating._id}
                                            >
                                                {deleting === rating._id
                                                    ? "A apagar..."
                                                    : "Apagar"}
                                            </button>
                                        </td>
                                    )}

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>

            )}

        </main>
    );
}
