import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../sidebar";
import Header from "../Header";
import styles from "./styles.module.scss";
import { apiFetch } from "../../services/api/config";
import { Link } from "react-router-dom";
import QrcodeReadPoint from "../qrCodeRead/pointOfInterest";

const ENDPOINT = "/points";
const PAGE_SIZE = 9;

export default function PointOfInterest() {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);

  const [filters, setFilters] = useState({
    published: "true",
    category: "",
    search: "",
  });

  const fetchPoints = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", PAGE_SIZE);

      if (filters.published !== "") params.set("published", filters.published);
      if (filters.category) params.set("category", filters.category);

      const res = await apiFetch(`${ENDPOINT}?${params.toString()}`, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      if (!Array.isArray(list)) throw new Error("Formato inválido");

      setPoints(list);
      setHasMore(Boolean(data?.pagination?.hasMore));
    } catch (err) {
      setError(err.message);
      setPoints([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchPoints();
  }, [fetchPoints]);

  const handleFilter = (key, value) => {
    setPage(1);
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const visible = points.filter((p) => {
    if (!filters.search) return true;
    const q = filters.search.toLowerCase();
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className={styles.museumLayout}>
      <Sidebar />

      <main className={styles.mainContent}>
        <Header />

        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>MUSEU</span>
          <h2 className={styles.pageTitle}>Pontos de interesse</h2>
          <p className={styles.pageSubtitle}>
            Explore os objetos e locais que contam a história da cidade.
          </p>
        </div>

        {/* ===== LEITOR QR (igual lógica do profile) ===== */}
        <div className={styles.filtersBar} style={{ flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
          <div>
            <h3 style={{ margin: 0 }}>Ler QR do ponto</h3>
            <p style={{ margin: "4px 0 0", fontSize: 14, color: "#666" }}>
              Escaneia o código junto da peça para abrires esse ponto.
            </p>
          </div>

          {showQRCode && <QrcodeReadPoint />}

          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setShowQRCode(!showQRCode)}
          >
            {showQRCode ? "Fechar câmara" : "Abrir câmara para ler QR"}
          </button>
        </div>

        {/* ===== FILTROS ===== */}
        <div className={styles.filtersBar}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Categoria</label>
            <input
              className={styles.filterInput}
              type="text"
              placeholder="Ex.: Objeto, Fotografia…"
              value={filters.category}
              onChange={(e) => handleFilter("category", e.target.value)}
            />
          </div>

          <div className={styles.filterGroup} style={{ flex: 1 }}>
            <label className={styles.filterLabel}>Pesquisar</label>
            <input
              className={styles.filterInput}
              type="text"
              placeholder="Título, descrição…"
              value={filters.search}
              onChange={(e) => handleFilter("search", e.target.value)}
            />
          </div>
        </div>

        {loading && (
          <div className={styles.stateBox}>
            <div className={styles.spinner} />
            <p>A carregar pontos de interesse…</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox}>
            <p>❌ {error}</p>
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className={styles.stateBox}>
            <p>Nenhum ponto de interesse encontrado.</p>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <>
            <div className={styles.cardsGrid}>
              {visible.map((point) => (
                <Link
                  key={point._id || point.id}
                  to={`/pointsOfInterest/${point._id || point.id}`}
                  className={styles.card}
                  style={{ textDecoration: "none" }}
                >
                  <div className={styles.cardImageWrap}>
                    {point.image ? (
                      <img
                        src={point.image}
                        alt={point.title}
                        className={styles.cardImage}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.parentElement.classList.add(styles.noImage);
                        }}
                      />
                    ) : (
                      <div className={styles.noImagePlaceholder}>Sem imagem</div>
                    )}
                  </div>

                  <div className={styles.cardBody}>
                    <span className={styles.cardCategory}>{point.category}</span>
                    <h3 className={styles.cardTitle}>{point.title}</h3>
                    <p className={styles.cardDesc}>{point.description}</p>
                  </div>
                </Link>
              ))}
            </div>

            <div className={styles.pagination}>
              <button
                className={styles.pageButton}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
              >
                ← Anterior
              </button>

              <span className={styles.pageInfo}>Página {page}</span>

              <button
                className={styles.pageButton}
                onClick={() => setPage((p) => p + 1)}
                disabled={!hasMore || loading}
              >
                Seguinte →
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}