import { createContext, useContext, useState, useCallback } from "react";
import { getSession, setSession, clearSession } from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => getSession());

    const login = useCallback((sessionUser) => {
        setSession(sessionUser);
        setUser(sessionUser);
    }, []);

    const logout = useCallback(() => {
        clearSession();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return ctx;
};
