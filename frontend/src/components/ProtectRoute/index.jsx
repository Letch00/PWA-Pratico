import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

const ProtectedRoute = ({ children, roles }) => {
  const { isValidLogin, isFetching, hasLogin } = useAuth();
  const [role, setRole] = useState(undefined); // undefined = a verificar
  const [checkingRole, setCheckingRole] = useState(Boolean(roles));

  useEffect(() => {
    hasLogin();
  }, []);

  useEffect(() => {
    if (!roles) {
      setCheckingRole(false);
      return;
    }
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const fromDecoded = data?.decoded;
        const fromUser = data?.user?.role?.scope;
        const raw = typeof fromDecoded === "string" ? fromDecoded : fromUser;
        setRole(raw ? String(raw).toLowerCase() : null);
      })
      .catch(() => setRole(null))
      .finally(() => setCheckingRole(false));
  }, [roles]);

  if (isFetching || checkingRole) {
    return <div>Loading</div>;
  }

  if (!isValidLogin) {
    return <Navigate to="/" />;
  }

  if (roles) {
    const allowed = roles.map((r) => r.toLowerCase());
    if (!role || !allowed.includes(role)) {
      return <Navigate to="/" />;
    }
  }

  return children;
};

export default ProtectedRoute;