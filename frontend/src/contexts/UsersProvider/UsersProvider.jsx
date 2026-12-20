import React, { useEffect, useMemo, useState } from "react";
import { UsersContext } from "./UsersContext";

export const UsersProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [isLogged, setLogin] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setLogin(!!data.auth))
      .catch(() => setLogin(false));
  }, []);

  const value = useMemo(
    () => ({ isLogged, setLogin, setUsers, countUsers: users.length }),
    [isLogged, users]
  );

  return (
    <UsersContext.Provider value={value}>
      {children}
    </UsersContext.Provider>
  );
};
