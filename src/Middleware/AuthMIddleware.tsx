import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";
import LogKed from "../helpers/LogKed";
import { LoadingScreen } from "../context/LoadingScreen";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export default function AuthMiddleware() {
  const [authorized, setAuthorized] = useState<boolean | null>(
    USE_MOCK ? true : null
  );

  useEffect(() => {
    if (USE_MOCK) {
      setAuthorized(true);
      return;
    }
    LogKed().then((res) => setAuthorized(Boolean(res)));
  }, []);

  if (authorized === null) {
    return <LoadingScreen />;
  }

  if (!authorized) {
    return <Navigate to="/auth/signin" replace />;
  }
  return <Outlet />;
}
