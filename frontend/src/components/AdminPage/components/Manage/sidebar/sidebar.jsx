import { NavLink, Outlet } from "react-router-dom";
import "./styles.scss";

const NAV = [
    { to: "/admin", label: "Visão geral", icon: "▦" },
    { to: "/admin/points", label: "Pontos de interesse", icon: "◎" },
    { to: "/admin/rooms", label: "Salas", },
    { to: "/admin/percursos", label: "Percursos", icon: "↗" },
    { to: "/admin/satisfacao", label: "Satisfação", icon: "♡" },
    { to: "/admin/loja", label: "Loja e encomendas", icon: "▣" },
    { to: "/admin/mensagens", label: "Mensagens e equipa", icon: "✉" },
    { to: "/admin/users", label: "Utilizadores", icon: "◎" },
];

export default function SideBar() {
    return (
        <div className="ga-layout">
            <aside className="ga-sidebar">
                <div className="ga-brand">
                    <span className="ga-brand-top">MUSEU</span>
                    <span className="ga-brand-bottom">
                        CASA DA
                        <br />
                        MEMÓRIA
                    </span>
                </div>

                <nav>
                    {NAV.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === "/admin"}
                            className={({ isActive }) => (isActive ? "active" : "")}
                        >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <div className="ga-main">
                <header className="ga-topbar">
                    <strong>Casa da Memória</strong>
                    <span>Ana Martins · Administradora</span>
                </header>

                <Outlet />
            </div>
        </div>
    );
}
