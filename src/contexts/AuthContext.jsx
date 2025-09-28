import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
const [token, setToken] = useState(() => {
return sessionStorage.getItem("token") || null;
});

const login = (newToken) => {
sessionStorage.setItem("token", newToken);
setToken(newToken);
};

const logout = () => {
sessionStorage.removeItem("token");
setToken(null);
};

return (
<AuthContext.Provider value={{ token, login, logout }}>
{children}
</AuthContext.Provider>
);
}

export const useAuth = () => useContext(AuthContext);