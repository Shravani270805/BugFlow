import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const restoreSession = async () => {
            const token = localStorage.getItem("bugflow_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const { data } = await api.get("/auth/profile");

                setUser(data.user);

                localStorage.setItem(
                    "bugflow_user",
                    JSON.stringify(data.user)
                );
            } catch {
                localStorage.removeItem("bugflow_token");
                localStorage.removeItem("bugflow_user");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    const saveSession = (data) => {
        localStorage.setItem("bugflow_token", data.token);

        localStorage.setItem(
            "bugflow_user",
            JSON.stringify(data.user)
        );

        setUser(data.user);
    };

    const login = async (email, password) => {
        const { data } = await api.post("/auth/login", {
            email,
            password
        });

        saveSession(data);

        return data.user;
    };

    const register = async (name, email, password) => {
        const { data } = await api.post("/auth/register", {
            name,
            email,
            password
        });

        saveSession(data);

        return data.user;
    };

    const logout = () => {
        localStorage.removeItem("bugflow_token");
        localStorage.removeItem("bugflow_user");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}