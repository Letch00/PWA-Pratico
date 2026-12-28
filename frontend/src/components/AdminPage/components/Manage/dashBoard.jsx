import { useEffect, useState } from "react";
import { api } from "../../api";
import "./styles.module.scss";

const DAY = 24 * 60 * 60 * 1000;
// o _id do MongoDB guarda a data de criação nos primeiros 8 caracteres
const createdAt = (doc) => new Date(parseInt(doc._id.slice(0, 8), 16) * 1000);

function ago(date) {
  const min = Math.max(0, Math.round((Date.now() - date) / 60000));
  if (min < 60) return `há ${min} min`;
  if (min < 1440) return `há ${Math.floor(min / 60)} h`;
  return `há ${Math.floor(min / 1440)} d`;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/visits/stats").then(setData).catch((err) => setError(err.message));
    api("/users/perfil").then((r) => setName(r.data?.username || "")).catch(() => {});
  }, []);

  if (error) return <div className="db-page"><p role="alert">{error}</p></div>;
  if (!data) return <div className="db-page"><p>A carregar…</p></div>;

  const { sessions, orders, surveys } = data;
  const now = Date.now();
  const since = (list, days) => list.filter((d) => now - createdAt(d) < days * DAY);
  const month = since(sessions, 30);
  const previous = since(sessions, 60).length - month.length;
  const change = previous
    ? `${(((month.length - previous) / previous) * 100).toFixed(1).replace(".", ",")}% este mês`
    : "Últimos 30 dias";
  const average = surveys.length
    ? surveys.reduce((t, s) => t + s.overallRating, 0) / surveys.length
    : null;

  const cards = [
    ["Visitas iniciadas", month.length.toLocaleString("pt-PT"), change],
    [
      "Percursos concluídos",
      sessions.reduce((t, s) => t + (s.badges?.length || 0), 0).toLocaleString("pt-PT"),
      "Total acumulado",
    ],
    [
      "Satisfação média",
      average ? `${average.toFixed(1).replace(".", ",")} / 5` : "—",
      surveys.length ? `Muito positiva (${surveys.length})` : "Sem avaliações",
    ],
    [
      "Encomendas",
      orders.length.toLocaleString("pt-PT"),
      `+${since(orders, 7).length} esta semana`,
    ],
  ];

  const days = Array.from({ length: 10 }, (_, i) => {
    const day = new Date(now - (9 - i) * DAY);
    return {
      label: day.toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit" }),
      total: sessions.filter((s) => createdAt(s).toDateString() === day.toDateString()).length,
      isToday: i === 9,
    };
  });
  const max = Math.max(1, ...days.map((d) => d.total));

  const activity = [
    ...orders.map((o) => ({
      id: o._id,
      date: createdAt(o),
      text: `Nova encomenda #${o._id.slice(-4)}`,
      who: o.customerName || "Cliente",
    })),
    ...surveys.map((s) => ({
      id: s._id,
      date: createdAt(s),
      text: `Nova avaliação · ${s.overallRating}/5`,
      who: "Visitante",
    })),
    ...sessions.map((s) => ({
      id: s._id,
      date: createdAt(s),
      text: "Visita iniciada",
      who: `Sessão #${s._id.slice(-4)}`,
    })),
  ]
    .sort((a, b) => b.date - a.date)
    .slice(0, 4);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 20 ? "Boa tarde" : "Boa noite";

  return (
    <div className="db-main">
      <header className="db-topbar">
        <span className="db-topbar-title">Dashboard</span>
      </header>

      <main className="db-page">
        <p className="db-eyebrow">CASA DA MEMÓRIA</p>
        <h1>
          {greeting}
          {name && `, ${name}`} 👋
        </h1>
        <p className="db-muted">Resumo da atividade do museu · Últimos 30 dias</p>

        {/* 4 Cartões de Métricas */}
        <div className="db-cards">
          {cards.map(([title, value, note]) => (
            <article key={title} className="db-box">
              <span className="db-muted">{title}</span>
              <strong>{value}</strong>
              <small>{note}</small>
            </article>
          ))}
        </div>

        {/* 2 Painéis Inferiores */}
        <div className="db-panels">
          <section className="db-box">
            <h2>Visitas por dia</h2>
            <div className="db-chart">
              {days.map((d) => (
                <div key={d.label} className={`db-col ${d.isToday ? "is-today" : ""}`}>
                  <div className="db-track">
                    <div
                      className="db-bar"
                      style={{ height: `${Math.max(12, (d.total / max) * 100)}%` }}
                      title={`${d.label}: ${d.total} visitas`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="db-box">
            <h2>Atividade recente</h2>
            {!activity.length && <p className="db-muted">Sem atividade.</p>}
            <ul>
              {activity.map((a) => (
                <li key={a.id}>
                  <strong>{a.text}</strong>
                  <div className="db-activity-meta">
                    <span className="db-muted">{ago(a.date)}</span>
                    <span className="db-who">{a.who}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
