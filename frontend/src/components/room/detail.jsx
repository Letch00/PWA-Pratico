
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Sidebar from "../sidebar";
import Header from "../Header";
import { apiFetch } from "../../services/api/config";
import styles from "./detail.module.scss";

export default function RoomDetails() {
    const { roomId } = useParams();

    const [room, setRoom] = useState(null);
    const [points, setPoints] = useState([]);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const canEdit = role === "admin" || role === "gestor";

    useEffect(() => {
        async function loadRoom() {
            setLoading(true);
            setError("");

            try {
                let currentRole = null;

                try {
                    const authResponse = await apiFetch("/auth/me");

                    if (authResponse.ok) {
                        const authData = await authResponse.json();
                        currentRole = String(
                            authData.decoded || authData.user?.role?.scope || ""
                        ).toLowerCase();
                    }
                } catch {
                    currentRole = null;
                }

                setRole(currentRole);

                const endpoint =
                    currentRole === "admin" || currentRole === "gestor"
                        ? `/rooms/backoffice/${roomId}`
                        : `/rooms/${roomId}`;

                const [roomResponse, pointsResponse] = await Promise.all([
                    apiFetch(endpoint, {
                        headers: { Accept: "application/json" }
                    }),
                    apiFetch("/points?limit=100", {
                        headers: { Accept: "application/json" }
                    })
                ]);

                if (!roomResponse.ok) {
                    if (roomResponse.status === 404) {
                        throw new Error("Sala não encontrada.");
                    }

                    throw new Error("Não foi possível carregar a sala.");
                }

                const roomData = await roomResponse.json();
                const pointsData = pointsResponse.ok
                    ? await pointsResponse.json()
                    : [];

                const pointList = Array.isArray(pointsData)
                    ? pointsData
                    : pointsData.data || [];

                setRoom(roomData);
                setPoints(pointList);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadRoom();
    }, [roomId]);

    const roomPoints = points.filter((point) => {
        const pointRoom =
            typeof point.room === "object"
                ? point.room?._id
                : point.room;

        return String(pointRoom) === String(room?._id);
    });

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
        `${window.location.origin}/rooms/${roomId}`
    )}`;

    return (
        <div className={styles.pageLayout}>
            <Sidebar />

            <main className={styles.mainContent}>
                <Header />

                {loading && (
                    <div className={styles.stateBox}>
                        <div className={styles.spinner} />
                        <p>A carregar sala...</p>
                    </div>
                )}

                {!loading && error && (
                    <div className={styles.stateBox}>
                        <p>{error}</p>

                        <Link to="/rooms" className={styles.backButton}>
                            Voltar às salas
                        </Link>
                    </div>
                )}

                {!loading && room && (
                    <>
                        <div className={styles.topActions}>
                            <Link
                                to="/rooms"
                                className={styles.backButton}
                            >
                                ← Voltar às salas
                            </Link>

                            {canEdit && (
                                <Link
                                    to={`/admin/rooms/${room._id}`}
                                    className={styles.editButton}
                                >
                                    Editar sala
                                </Link>
                            )}
                        </div>

                        <article className={styles.detailsCard}>
                            <header className={styles.pointHeader}>
                                <div>
                                    <span className={styles.category}>
                                        SALA DO MUSEU
                                    </span>

                                    <h1 className={styles.title}>
                                        {room.name}
                                    </h1>
                                </div>

                                {canEdit && (
                                    <span className={
                                        room.available
                                            ? styles.publishedBadge
                                            : styles.draftBadge
                                    }>
                                        {room.available
                                            ? "Disponível"
                                            : "Indisponível"}
                                    </span>
                                )}
                            </header>

                            {room.description && (
                                <section className={styles.section}>
                                    <h2>Apresentação</h2>

                                    <p className={styles.description}>
                                        {room.description}
                                    </p>
                                </section>
                            )}

                            <section className={styles.section}>
                                <h2>Pontos de interesse</h2>

                                {roomPoints.length === 0 ? (
                                    <p className={styles.description}>
                                        Esta sala ainda não tem pontos de
                                        interesse associados.
                                    </p>
                                ) : (
                                    <div className={styles.gallery}>
                                        {roomPoints.map((point) => (
                                            <Link
                                                key={point._id}
                                                to={`/pointsOfInterest/${point._id}`}
                                                className={styles.mediaLink}
                                            >
                                                {point.title}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </article>
                    </>
                )}
            </main>
        </div>
    );
}
