import { useContext } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { UsersContext } from "../../../../../contexts/UsersProvider/UsersContext.jsx";
import "./styles.scss";

// Quem pode ver cada ligação (as que não estão aqui são para todos: Pontos, Salas, Percursos, Mensagens)
const ONLY = {
  "/admin": ["admin", "gestor"],
  "/admin/museu": ["admin"],
  "/admin/users": ["admin"],
  "/admin/shop": ["admin", "gestor"],
  "/admin/satisfacao": ["admin", "gestor"],
};

const ROLE_LABEL = {
  admin: "Administrador",
  gestor: "Gestor",
  utilizador: "Utilizador",
};

const NAV = [
  { to: "/admin", label: "Visão geral", icon: "▦" },
  { to: "/admin/points", label: "Pontos de interesse", icon: "◎" },
  { to: "/admin/rooms", label: "Salas", icon: "▢" },
  { to: "/admin/route", label: "Percursos", icon: "↗" },
  { to: "/admin/challenges", label: "Desafios", icon: "◆" },
  { to: "/admin/rating", label: "Avaliações", icon: "♡" },
  { to: "/admin/shop", label: "Loja e encomendas", icon: "▣" },
  { to: "/admin/mensagens", label: "Mensagens e equipa", icon: "✉" },
  { to: "/admin/users", label: "Utilizadores", icon: "◎" },
];

export default function SideBar() {
  const { setLogin, role } = useContext(UsersContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Erro ao terminar sessão.");
      }

      setLogin(false);
      navigate("/");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="ga-layout">
      <aside className="ga-sidebar">
        <div className="ga-brand">
          <span className="ga-brand-top">MUSEU</span>
          <span className="ga-brand-bottom">
            CASA DA <br /> MEMÓRIA
          </span>
        </div>

        <nav>
          {NAV.filter((item) => !ONLY[item.to] || ONLY[item.to].includes(role)).map(
            (item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/admin"}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            )
          )}
        </nav>
      </aside>

      <div className="ga-main">
        <header className="ga-topbar">
          <strong>Casa da Memória</strong>

          <div className="ga-topbar-actions">
            <Link to="/" className="ga-back-link">
              <span>←</span> Voltar ao museu
            </Link>

            <div className="ga-user-actions">
              <span className="ga-role">
                {ROLE_LABEL[role] || "Utilizador"}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="ga-logout"
              >
                Terminar sessão
              </button>
            </div>
          </div>
        </header>

        <Outlet />
      </div>
    </div>
  );
}
