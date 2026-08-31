/* The parent console shell. Uses the shared app shell (left sidebar on web,
   bottom nav on mobile), so navigation matches the kid experience. English-only.
   Assign is launched from the dashboard's per-child button and from the nav. */
import { useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { ShellLayout, type NavItem } from "@/components/ShellLayout";
import { Tara } from "@/icons";
import { useT } from "@/i18n";
import { Dashboard } from "./Dashboard";
import { VerificationQueue } from "./VerificationQueue";
import { AssignChore } from "./AssignChore";
import { RewardsManager } from "./RewardsManager";
import { Settings } from "./Settings";

type Section = "home" | "verify" | "assign" | "rewards" | "profile";

export function ParentShell() {
  const [section, setSection] = useState<Section>("home");
  const [assignKid, setAssignKid] = useState<string | undefined>(undefined);
  const t = useT();
  const { loading, error, awaitingTasks, redemptions, can } = useAppData();

  const pendingCoupons = redemptions.filter((r) => r.status === "pending").length;

  /* Roles are permissions, not labels: a helper verifies but never tunes the
     star economy, so tabs they cannot use simply aren't there. */
  const items: NavItem[] = [
    { id: "home", glyph: "home", label: t("p.nav.home"), ariaLabel: t("p.nav.home") },
    ...(can.verify
      ? [{ id: "verify", glyph: "check", label: t("p.nav.verify"), ariaLabel: t("p.nav.verify"), badge: awaitingTasks.length || undefined } as NavItem]
      : []),
    ...(can.assign
      ? [{ id: "assign", glyph: "plus", label: t("p.nav.assign"), ariaLabel: t("p.nav.assign") } as NavItem]
      : []),
    ...(can.manageRewards
      ? [{ id: "rewards", glyph: "gift", label: t("p.nav.rewards"), ariaLabel: t("p.nav.rewards"), badge: pendingCoupons || undefined } as NavItem]
      : []),
    { id: "profile", glyph: "users", label: t("p.nav.profile"), ariaLabel: t("p.nav.profile") },
  ];

  // If the acting adult changes to someone without rights to the open tab,
  // fall back to Home rather than showing a screen they can't use.
  const allowed = new Set(items.map((i) => i.id));
  const current: Section = allowed.has(section) ? section : "home";

  function goAssign(kidId?: string) {
    setAssignKid(kidId);
    setSection("assign");
  }

  return (
    <ShellLayout
      items={items}
      activeId={current}
      onSelect={(id) => {
        if (id === "assign") setAssignKid(undefined);
        setSection(id as Section);
      }}
      navAriaLabel={t("p.nav.aria")}
    >
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "14px 16px 0" }}>
        {loading ? (
          <Centered>
            <div className="anim-floaty tara-glow" style={{ display: "inline-block" }}>
              <Tara mood="happy" size={100} />
            </div>
            <p style={msg}>{t("p.loading")}</p>
          </Centered>
        ) : error ? (
          <Centered>
            <Tara mood="wait" size={100} />
            <p style={{ ...msg, color: "var(--redo-strong)" }}>{error}</p>
          </Centered>
        ) : current === "home" ? (
          <Dashboard onVerify={() => setSection("verify")} onAssign={goAssign} />
        ) : current === "verify" ? (
          <VerificationQueue />
        ) : current === "assign" ? (
          <AssignChore presetKidId={assignKid} onDone={() => setSection("home")} />
        ) : current === "rewards" ? (
          <RewardsManager />
        ) : (
          <Settings />
        )}
      </div>
    </ShellLayout>
  );
}

const msg: React.CSSProperties = { marginTop: 12, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 19, color: "var(--ink2)" };

function Centered({ children }: { children: React.ReactNode }) {
  return <div style={{ textAlign: "center", padding: "70px 16px" }}>{children}</div>;
}
