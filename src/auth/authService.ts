/* Passwordless email-OTP auth. Real implementation uses Supabase
   (signInWithOtp → verifyOtp); the demo implementation accepts the code 1234
   and keeps a lightweight session in localStorage, so the flow is real code
   from the UI's point of view even with no backend. */
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export interface Session {
  email: string;
  userId?: string;
}

export const DEMO_CODE = "1234";
export const isDemoAuth = !isSupabaseConfigured;

const DEMO_SESSION_KEY = "sitara.session.v1";

export interface AuthService {
  getSession(): Promise<Session | null>;
  sendCode(email: string): Promise<void>;
  /** Returns the session on success; throws on a wrong/expired code. */
  verifyCode(email: string, code: string): Promise<Session>;
  signOut(): Promise<void>;
  /** Subscribe to sign-in / sign-out; returns an unsubscribe fn. */
  onChange(cb: (session: Session | null) => void): () => void;
}

/* -------------------------------- demo mode ------------------------------- */

function demoService(): AuthService {
  const listeners = new Set<(s: Session | null) => void>();
  const read = (): Session | null => {
    try {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  };
  const write = (s: Session | null) => {
    if (s) localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(DEMO_SESSION_KEY);
    listeners.forEach((cb) => cb(s));
  };
  return {
    async getSession() {
      return read();
    },
    async sendCode() {
      // no-op: the demo code is always 1234
    },
    async verifyCode(email, code) {
      if (code !== DEMO_CODE) {
        throw new Error("That code isn't right — try again");
      }
      const session: Session = { email: email.trim().toLowerCase() };
      write(session);
      return session;
    },
    async signOut() {
      write(null);
    },
    onChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}

/* ------------------------------ supabase mode ----------------------------- */

function supabaseService(): AuthService {
  const db = supabase!;
  return {
    async getSession() {
      const { data } = await db.auth.getSession();
      const u = data.session?.user;
      return u ? { email: u.email ?? "", userId: u.id } : null;
    },
    async sendCode(email) {
      const { error } = await db.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true },
      });
      if (error) throw error;
    },
    async verifyCode(email, code) {
      const { data, error } = await db.auth.verifyOtp({
        email: email.trim(),
        token: code,
        type: "email",
      });
      if (error) throw new Error("That code isn't right — try again");
      const u = data.user;
      return { email: u?.email ?? email, userId: u?.id };
    },
    async signOut() {
      await db.auth.signOut();
    },
    onChange(cb) {
      const { data } = db.auth.onAuthStateChange((_event, session) => {
        const u = session?.user;
        cb(u ? { email: u.email ?? "", userId: u.id } : null);
      });
      return () => data.subscription.unsubscribe();
    },
  };
}

export const authService: AuthService = isSupabaseConfigured
  ? supabaseService()
  : demoService();
