

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { UsersContext } from "./UsersContext";

export const UsersProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [isLogged, setLogin] = useState(false);
  const [role, setRole] = useState(null);

  const refreshUser = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Não está autenticado");
      }

      const data = await response.json();

      const userRole =
        typeof data.decoded === "string"
          ? data.decoded
          : data.user?.role?.scope;

      setRole(userRole ? userRole.toLowerCase() : null);
      setLogin(!!data.auth);

      return data;
    } catch (error) {
      setLogin(false);
      setRole(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      isLogged,
      setLogin,
      role,
      setRole,
      refreshUser,
      setUsers,
      countUsers: users.length,
    }),
    [isLogged, role, refreshUser, users]
  );

  return (
    <UsersContext.Provider value={value}>
      {children}
    </UsersContext.Provider>
  );
};