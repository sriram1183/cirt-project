import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Check for existing session
        const auth = localStorage.getItem("auth");
        const role = localStorage.getItem("role");
        const name = localStorage.getItem("name") || "User";

        if (auth && role) {
            setUser({ auth, role, name });
        }
        setLoading(false);
    }, []);

    const login = (auth, role, name, redirectPath) => {
        localStorage.setItem("auth", auth);
        localStorage.setItem("role", role);
        localStorage.setItem("name", name);
        setUser({ auth, role, name });
        toast.success("Successfully logged in!");
        navigate(redirectPath || "/");
    };

    const logout = () => {
        localStorage.removeItem("auth");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        setUser(null);
        toast.success("Logged out successfully");
        navigate("/");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
