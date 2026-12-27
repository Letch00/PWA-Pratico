import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import { describe, beforeEach, afterEach, it, expect, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { UsersContext } from "../../../contexts/UsersProvider";
import HomePage from "../../../components/HomePage";

describe("HomePage", () => {
    beforeEach(() => {
        vi.stubGlobal(
            "fetch",
            vi.fn(() =>
                Promise.resolve({
                    ok: true,
                    json: () =>
                        Promise.resolve({
                            name: "Museu Teste",
                            description: "Descrição de teste",
                            hourAvailable: "10h - 18h",
                            image: "image",
                            contacts: { email: "geral@teste.pt", phone: 253000000 },
                        }),
                })
            )
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    const renderPage = () =>
        render(
            <MemoryRouter>
                <UsersContext.Provider value={{ isLogged: false, role: null }}>
                    <HomePage />
                </UsersContext.Provider>
            </MemoryRouter>
        );

    it("mostra os dados do museu vindos da API", async () => {
        renderPage();

        expect(await screen.findByText("Bem-vindo à Museu Teste")).toBeInTheDocument();
        expect(screen.getByText("Descrição de teste")).toBeInTheDocument();
        expect(screen.getByText("10h - 18h")).toBeInTheDocument();
        expect(screen.getByText("Email: geral@teste.pt")).toBeInTheDocument();
    });

    it("mostra os atalhos do guia", async () => {
        renderPage();

        await screen.findByText("Bem-vindo à Museu Teste");
        expect(screen.getByRole("heading", { name: "Salas e pontos" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Percursos guiados" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Desafios" })).toBeInTheDocument();
    });
});
