/* Root: providers, the night-sky overlay, and the top-level route —
   signed out → AuthScreen, signed in → the kid experience. */
import { AuthProvider, useAuth } from "@/auth/AuthProvider";
import { SettingsProvider } from "@/app/SettingsProvider";
import { AppDataProvider } from "@/app/AppDataProvider";
import { ToastProvider } from "@/app/ToastProvider";
import { RoleProvider, useRole } from "@/app/RoleProvider";
import { Starfield } from "@/components/Starfield";
import { AuthScreen } from "@/screens/AuthScreen";
import { KidShell } from "@/screens/kid/KidShell";
import { ParentShell } from "@/screens/parent/ParentShell";
import { Tara } from "@/icons";

function RoleRouter() {
  const { role } = useRole();
  return role === "parent" ? <ParentShell /> : <KidShell />;
}

function Routed() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div className="anim-floaty tara-glow">
          <Tara mood="happy" size={96} />
        </div>
      </div>
    );
  }

  if (!session) return <AuthScreen />;

  return (
    <AppDataProvider>
      <ToastProvider>
        <RoleProvider>
          <RoleRouter />
        </RoleProvider>
      </ToastProvider>
    </AppDataProvider>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <Starfield />
        <Routed />
      </AuthProvider>
    </SettingsProvider>
  );
}
