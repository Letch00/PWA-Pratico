import React from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { UsersContext } from "../../contexts/UsersProvider";
import Header from ".";

describe("Header", () => {
    beforeEach(() => {
        // o Header pede o nome do museu à API; aqui respondemos nós
        vi.stubGlobal(
            "fetch",
            vi.fn(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({ name: "Museu Teste" }),
                })
            )
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    // o Header usa useNavigate, por isso tem de estar dentro de um Router
    const renderComponent = (value) => {
        return render(
            <MemoryRouter>
                <UsersContext.Provider value={value}>
                    <Header />
                </UsersContext.Provider>
            </MemoryRouter>
        );
    };

    it("mostra o nome do museu vindo da API", async () => {
        renderComponent({ isLogged: false, role: null });

        expect(await screen.findByText("Museu Teste")).toBeInTheDocument();
        expect(screen.getByText("Guia digital do museu")).toBeInTheDocument();
    });

    it("não mostra o painel de administração a um visitante", async () => {
        renderComponent({ isLogged: false, role: null });

        await screen.findByText("Museu Teste");
        expect(screen.queryByText("Painel de administração")).not.toBeInTheDocument();
    });

    describe.each(["admin", "gestor", "utilizador"])("quando o perfil é %s", (role) => {
        it("mostra a ligação para o painel de administração", async () => {
            renderComponent({ isLogged: true, role });

            await screen.findByText("Museu Teste");
            expect(screen.getByText("Painel de administração")).toBeInTheDocument();
        });
    });
});
