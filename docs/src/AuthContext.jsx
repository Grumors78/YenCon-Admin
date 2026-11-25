import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api.js";

const AuthContext = createContext(null);

// Only accounts with the admin role get in. The server checks the role again on every request.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then((d) => (d.user.role === "admin" ? setUser(d.user) : setToken(null)))
      .catch((e) => { if (e.status === 401 || e.status === 403) setToken(null); })
      .finally(() => setLoading(false));
  }, []);

  const value = {
    user,
    loading,
    login: async (login, password) => {
      const d = await api("/auth/login", { method: "POST", body: { login, password } });
      if (d.user.role !== "admin") throw new Error("This account is not an admin.");
      setToken(d.token);
      setUser(d.user);
    },
    logout: () => { setToken(null); setUser(null); },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
