/* The kid experience shell: the shared app shell (sidebar on web, bottom nav on
   mobile) plus the active tab. */
import { useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { ShellLayout, type NavItem } from "@/components/ShellLayout";
import { Tara, type GlyphName } from "@/icons";
import { useT, type StringKey } from "@/i18n";
import { KidToday } from "./KidToday";
import { StarWallet } from "./StarWallet";
import { Garden } from "./Garden";
import { RewardShop } from "./RewardShop";

type Tab = "today" | "wallet" | "shop" | "garden";

const NAV: { tab: Tab; glyph: GlyphName; key: StringKey }[] = [
  { tab: "today", glyph: "home", key: "nav.today" },
  { tab: "wallet", glyph: "star", key: "nav.stars" },
  { tab: "shop", glyph: "gift", key: "nav.shop" },
  { tab: "garden", glyph: "leaf", key: "nav.garden" },
];

export function KidShell() {
  const [tab, setTab] = useState<Tab>("today");
  const { loading, error } = useAppData();
  const t = useT();

  const items: NavItem[] = NAV.map((n) => ({
    id: n.tab,
    glyph: n.glyph,
    label: t(n.key),
    ariaLabel: t(n.key),
  }));

  return (
    <ShellLayout items={items} activeId={tab} onSelect={(id) => setTab(id as Tab)} navAriaLabel="Kid navigation">
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : tab === "today" ? (
        <KidToday />
      ) : tab === "wallet" ? (
        <StarWallet onGoShop={() => setTab("shop")} />
      ) : tab === "shop" ? (
        <RewardShop />
      ) : (
        <Garden />
      )}
    </ShellLayout>
  );
}

function LoadingState() {
  const t = useT();
  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "80px 16px", textAlign: "center" }}>
      <div className="anim-floaty tara-glow" style={{ display: "inline-block" }}>
        <Tara mood="happy" size={110} />
      </div>
      <div style={{ marginTop: 12, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 20, color: "var(--ink2)" }}>
        {t("today.loading")}
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "80px 16px", textAlign: "center" }}>
      <div style={{ display: "inline-block" }}>
        <Tara mood="wait" size={110} />
      </div>
      <div style={{ marginTop: 12, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 20, color: "var(--redo-strong)" }}>
        {message}
      </div>
    </div>
  );
}

