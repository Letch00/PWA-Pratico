
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Sidebar from "../sidebar";
import Header from "../Header";
import { apiFetch } from "../../services/api/config";
import styles from "./details.module.scss";
import { getSessionCredentials } from "../../services/api/visit";
import Challenges from "../challenge";


export default function PointOfInterestDetails() {
    const { pointId } = useParams();

    const [point, setPoint] = useState(null);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showChallenges, setShowChallenges] = useState(false);

    const canEdit = role === "admin" || role === "gestor";

    useEffect(() => {
        async function loadPoint() {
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
                        ? `/points/backoffice/${pointId}`
                        : `/points/${pointId}`;

                const response = await apiFetch(endpoint, {
                    headers: { Accept: "application/json" },
                });

                if (!response.ok) {
                    if (response.status === 404) {
                        throw new Error("Ponto de interesse não encontrado ou não publicado.");
                    }

                    throw new Error("Não foi possível carregar o ponto de interesse.");
                }

                const data = await response.json();
                setPoint(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadPoint();
    }, [pointId]);

    const [visitMessage, setVisitMessage] = useState("");


    async function markVisited() {
        try {
            const { sessionId, token } = await getSessionCredentials();

            const res = await apiFetch(
                `/visits/${sessionId}/points/${pointId}`,
                {
                    method: "POST",
                    headers: {
                        "x-visitor-token": token
                    }
                }
            );

            const result = await res.json();

            if (!res.ok) throw new Error(result.message);

            setVisitMessage(
                result.message === "Point already visited"
                    ? "Este ponto já estava visitado"
                    : `Ponto visitado! (${result.visitedCount}/${result.totalPoints})`
            );

            // Mostrar os desafios deste ponto
            setShowChallenges(true);

        } catch (err) {
            setVisitMessage(err.message);
        }
    }


    const roomName =
        typeof point?.room === "object"
            ? point.room?.name
            : point?.room;

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
        `${window.location.origin}/pointsOfInterest/${pointId}`
    )}`;

    const downloadQr = async () => {
        const blob = await (await fetch(qrUrl)).blob();
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `qr-ponto-${pointId}.png`;
        link.click();
        URL.revokeObjectURL(link.href);
    };

    return (
        <div className={styles.pageLayout}>
            <Sidebar />

            <main className={styles.mainContent}>
                <Header />

                {loading && (
                    <div className={styles.stateBox}>
                        <div className={styles.spinner} />
                        <p>A carregar ponto de interesse...</p>
                    </div>
                )}

                {!loading && error && (
                    <div className={styles.stateBox}>
                        <p>{error}</p>
                        <Link to="/pointsOfInterest" className={styles.backButton}>
                            Voltar aos pontos de interesse
                        </Link>
                    </div>
                )}

                {!loading && point && (
                    <>
                        <div className={styles.topActions}>
                            <Link
                                to="/pointsOfInterest"
                                className={styles.backButton}
                            >
                                ← Voltar aos pontos
                            </Link>

                            {canEdit && (
                                <Link
                                    to={`/admin/pontos/${point._id}`}
                                    className={styles.editButton}
                                >
                                    Editar ponto
                                </Link>
                            )}

                            <button type="button" onClick={markVisited} className={styles.editButton}>
                                Marcar como visitado
                            </button>
                            {visitMessage && <span>{visitMessage}</span>}
                        </div>

                        <article className={styles.detailsCard}>
                            <header className={styles.pointHeader}>
                                <div>
                                    <span className={styles.category}>
                                        {point.category}
                                    </span>

                                    <h1 className={styles.title}>
                                        {point.title}
                                    </h1>

                                    {roomName && (
                                        <p className={styles.room}>
                                            🏛️ Sala: {roomName}
                                        </p>
                                    )}
                                </div>

                                {canEdit && (
                                    <span className={
                                        point.published
                                            ? styles.publishedBadge
                                            : styles.draftBadge
                                    }>
                                        {point.published ? "Publicado" : "Rascunho"}
                                    </span>
                                )}
                            </header>
                            {showChallenges && (
                                <Challenges pointId={pointId} />
                            )}
                            {point.image && (
                                <div className={styles.featuredImage}>
                                    <img
                                        src={point.image}
                                        alt={point.title}
                                    />
                                </div>
                            )}

                            <div style={{ margin: "16px 0" }}>
                                <h3>Código QR</h3>
                                <img src={qrUrl} alt="Código QR desta página" width="150" height="150" />
                                <p>
                                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={downloadQr}>
                                        Descarregar QR
                                    </button>
                                </p>
                            </div>

                            {point.visible?.description !== false && (
                                <section className={styles.section}>
                                    <h2>Apresentação</h2>
                                    <p className={styles.description}>
                                        {point.description}
                                    </p>
                                </section>
                            )}

                            {point.visible?.gallery !== false &&
                                point.gallery?.length > 0 && (
                                    <section className={styles.section}>
                                        <h2>Galeria de fotografias</h2>

                                        <div className={styles.gallery}>
                                            {point.gallery.map((image, index) => (
                                                <a
                                                    key={`${image}-${index}`}
                                                    href={image}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <img
                                                        src={image}
                                                        alt={`${point.title} - Fotografia ${index + 1}`}
                                                        loading="lazy"
                                                    />
                                                </a>
                                            ))}
                                        </div>
                                    </section>
                                )}

                            {point.visible?.video !== false &&
                                point.videos?.length > 0 && (
                                    <section className={styles.section}>
                                        <h2>Vídeos</h2>

                                        <div className={styles.videoList}>
                                            {point.videos.map((video, index) => (
                                                <a
                                                    key={`${video}-${index}`}
                                                    href={video}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={styles.mediaLink}
                                                >
                                                    <span>▶</span>
                                                    Ver vídeo {index + 1}
                                                </a>
                                            ))}
                                        </div>
                                    </section>
                                )}

                            {point.visible?.documents !== false &&
                                point.documents?.length > 0 && (
                                    <section className={styles.section}>
                                        <h2>Ficha técnica e documentos</h2>

                                        <div className={styles.documentList}>
                                            {point.documents.map((document, index) => (
                                                <a
                                                    key={`${document.url}-${index}`}
                                                    href={document.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={styles.documentLink}
                                                >
                                                    <span>📄</span>
                                                    {document.name || `Documento ${index + 1}`}
                                                    <span className={styles.openDocument}>
                                                        Abrir →
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    </section>
                                )}
                        </article>
                    </>
                )}
            </main>
        </div>
    );
}
