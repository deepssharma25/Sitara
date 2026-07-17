/* Auth context — exposes the current session and the OTP actions to the app. */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authService, type Session } from "./authService";

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<Session>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService.getSession().then((s) => {
      if (active) {
        setSession(s);
        setLoading(false);
      }
    });
    const unsub = authService.onChange((s) => setSession(s));
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const sendCode = useCallback((email: string) => authService.sendCode(email), []);
  const verifyCode = useCallback(async (email: string, code: string) => {
    const s = await authService.verifyCode(email, code);
    setSession(s);
    return s;
  }, []);
  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, loading, sendCode, verifyCode, signOut }),
    [session, loading, sendCode, verifyCode, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
