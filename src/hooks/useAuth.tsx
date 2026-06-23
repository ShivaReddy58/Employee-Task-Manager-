import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  setUser: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load initial user state from localStorage
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("taskflow_user");
        if (stored) {
          setUserState(JSON.parse(stored));
        }
      } catch (err) {
        console.error("Failed to load auth state from local storage", err);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  function setUser(u: AuthUser | null) {
    setUserState(u);
    if (typeof window !== "undefined") {
      if (u) {
        localStorage.setItem("taskflow_user", JSON.stringify(u));
      } else {
        localStorage.removeItem("taskflow_user");
      }
    }
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
