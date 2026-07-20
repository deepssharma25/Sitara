/* Tiny transient toast — a pill that fades in near the top and clears itself.
   Ported from the prototype's toast behavior (~2.3s). */
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

const ToastContext = createContext<(msg: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const toast = useCallback((message: string) => {
    setMsg(message);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 2300);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {msg && (
        <div
          role="status"
          className="anim-fadeup"
          style={{
            position: "fixed",
            top: 64,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 400,
            background: "var(--ink)",
            color: "var(--bg)",
            padding: "10px 20px",
            borderRadius: 999,
            fontFamily: "'Baloo 2', cursive",
            fontWeight: 700,
            fontSize: 15,
            boxShadow: "var(--shadow)",
            maxWidth: "88vw",
            textAlign: "center",
          }}
        >
          {msg}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
