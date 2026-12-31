
import { useCallback, useState } from "react";

export const useAuth = () => {
    const [isValidLogin, setValidLogin] = useState(false);
    const [isFetching, setFeching] = useState(true);

    const hasLogin = useCallback(() => {
        setFeching(true);

        fetch("/api/auth/me", {
            headers: { Accept: "application/json" },
            credentials: "include",
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Não autenticado");
                }
                return response.json();
            })
            .then((response) => {
                const role =
                    typeof response.decoded === "string"
                        ? response.decoded.toLowerCase()
                        : response.user?.role?.scope?.toLowerCase();

                const allowed =
                    response.auth &&
                    ["admin", "gestor", "utilizador"].includes(role);

                setValidLogin(!!allowed);
            })
            .catch(() => {
                setValidLogin(false);
            })
            .finally(() => {
                setFeching(false);
            });
    }, []);

    return {
        isValidLogin,
        hasLogin,
        isFetching
    };
};
