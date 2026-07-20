/* Which experience is on screen: the kid app, the parent console, or the
   (later) verifier screen. Real users see only their own role after login;
   the demo email lands on the parent console, and the header role switcher is
   a DEMO affordance for hopping between views while building. */
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { DEMO_EMAIL } from "@/domain/seed";

export type ViewRole = "kid" | "parent" | "verifier";

interface RoleContextValue {
  role: ViewRole;
  setRole: (r: ViewRole) => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  // Demo family email → parent console (per the handoff routing rule).
  const [role, setRole] = useState<ViewRole>(
    session?.email?.toLowerCase() === DEMO_EMAIL ? "parent" : "kid",
  );
  const value = useMemo(() => ({ role, setRole }), [role]);
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within <RoleProvider>");
  return ctx;
}
