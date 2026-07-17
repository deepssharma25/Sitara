/* PARENT — Rewards manager: approve/return the coupons kids have redeemed,
   tune privilege prices, and add new privileges. English-only. */
import { useState } from "react";
import { useAppData } from "@/app/AppDataProvider";
import { useToast } from "@/app/ToastProvider";
import { CUSTOM_ICONS } from "@/domain/library";
import type { IconName } from "@/icons";
import { Icon } from "@/icons";
import { Star, useLoc } from "@/components/ui";
import { useT } from "@/i18n";

export function RewardsManager() {
  const t = useT();
  const L = useLoc();
  const { rewards, redemptions, kidById, approveRedemption, declineRedemption, updateRewardPrice, createReward } = useAppData();
  const toast = useToast();
  const pending = redemptions.filter((r) => r.status === "pending");

  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newIcon, setNewIcon] = useState<IconName>("ticket");
  const [newPrice, setNewPrice] = useState(10);

  async function approve(id: string) {
    await approveRedemption(id);
    toast(t("p.rewards.approved"));
  }
  async function decline(id: string) {
    const res = await declineRedemption(id);
    toast(t("p.rewards.returned", { name: res.kid.name }));
  }
  async function addPrivilege() {
    if (!newTitle.trim()) return;
    await createReward({ title: { en: newTitle.trim(), hi: newTitle.trim() }, icon: newIcon, price: newPrice });
    toast(t("p.rewards.added"));
    setAdding(false);
    setNewTitle("");
    setNewIcon("ticket");
    setNewPrice(10);
  }

  return (
    <div style={{ marginTop: 6 }}>
      <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 26 }}>{t("p.rewards.title")}</h1>

      {/* Coupons awaiting approval */}
      <SectionTitle>{t("p.rewards.couponsToApprove")} {pending.length > 0 && <Count n={pending.length} />}</SectionTitle>
      {pending.length === 0 ? (
        <Empty>{t("p.rewards.noCoupons")}</Empty>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 12 }}>
          {pending.map((r) => {
            const reward = rewards.find((x) => x.id === r.rewardId);
            const kid = kidById(r.kidId);
            return (
              <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, border: "3px dashed var(--marigold)", borderRadius: 20, padding: 14, background: "var(--marigold-soft)" }}>
                <Icon name={reward?.icon ?? "ticket"} size={44} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15.5, lineHeight: 1.15 }}>
                    {kid?.name}: {reward ? L(reward.title) : ""}
                  </div>
                  <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700, fontSize: 12, letterSpacing: 2, color: "var(--marigold-deep)" }}>{r.code}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
                  <button onClick={() => approve(r.id)} className="chunky" style={{ cursor: "pointer", border: "none", borderRadius: 12, padding: "8px 12px", minHeight: 40, background: "var(--teal)", color: "var(--on-teal)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5, ["--btn-deep" as string]: "var(--teal-deep)", boxShadow: "0 3px 0 var(--teal-deep)" }}>{t("p.approve")}</button>
                  <button onClick={() => decline(r.id)} style={{ cursor: "pointer", border: "2px solid var(--line)", borderRadius: 12, padding: "7px 12px", background: "var(--card)", color: "var(--ink2)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5 }}>{t("p.rewards.returnStars")}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Privilege price menu */}
      <SectionTitle>{t("p.rewards.menu")}</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 12 }}>
        {rewards.map((r) => (
          <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: 12, boxShadow: "var(--shadow-sm)" }}>
            <span style={{ width: 48, height: 48, borderRadius: 14, background: "var(--card2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <Icon name={r.icon} size={38} />
            </span>
            <div style={{ flex: 1, minWidth: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14.5 }}>{L(r.title)}</div>
            <Stepper value={r.price} onChange={(v) => updateRewardPrice(r.id, v)} />
          </div>
        ))}
      </div>

      {/* Add privilege */}
      {adding ? (
        <div style={{ marginTop: 12, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: 16 }}>
          <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, marginBottom: 10 }}>{t("p.rewards.newPriv")}</div>
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t("p.rewards.newPrivPlaceholder")} style={inputStyle} />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {CUSTOM_ICONS.map((ic) => (
              <button key={ic} onClick={() => setNewIcon(ic)} aria-label={ic} style={{ width: 46, height: 46, borderRadius: 12, cursor: "pointer", background: "var(--card2)", border: `2px solid ${ic === newIcon ? "var(--marigold)" : "var(--line)"}`, display: "grid", placeItems: "center" }}>
                <Icon name={ic} size={32} />
              </button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 14 }}>
            <span style={{ fontWeight: 800, fontSize: 14, color: "var(--ink2)" }}>{t("p.rewards.starPrice")}</span>
            <Stepper value={newPrice} onChange={setNewPrice} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button onClick={() => setAdding(false)} style={{ flex: 1, minHeight: 48, cursor: "pointer", borderRadius: 14, border: "2px solid var(--line)", background: "var(--card2)", color: "var(--ink2)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15 }}>{t("p.cancel")}</button>
            <button onClick={addPrivilege} disabled={!newTitle.trim()} className="chunky" style={{ flex: 1.3, minHeight: 48, cursor: "pointer", border: "none", borderRadius: 14, background: newTitle.trim() ? "var(--marigold)" : "var(--card2)", color: newTitle.trim() ? "var(--on-marigold)" : "var(--ink3)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: newTitle.trim() ? "0 4px 0 var(--marigold-deep)" : "none" }}>{t("p.save")}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAdding(true)} style={{ marginTop: 12, width: "100%", minHeight: 50, cursor: "pointer", border: "2px dashed var(--teal)", borderRadius: 16, background: "var(--teal-soft)", color: "var(--teal-text)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15 }}>
          {t("p.rewards.addPriv")}
        </button>
      )}

      <div style={{ marginTop: 16, textAlign: "center", fontWeight: 800, fontSize: 12.5, color: "var(--ink3)" }}>
        {t("p.rewards.privOnly")}
      </div>
    </div>
  );
}

function Stepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const btn: React.CSSProperties = { width: 34, height: 34, borderRadius: 10, cursor: "pointer", border: "2px solid var(--line)", background: "var(--card2)", color: "var(--ink)", fontWeight: 800, fontSize: 18, lineHeight: 1, display: "grid", placeItems: "center" };
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
      <button onClick={() => onChange(Math.max(1, value - 1))} aria-label="decrease" style={btn}>−</button>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, minWidth: 44, justifyContent: "center", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16 }}>
        <Star size={15} /> {value}
      </span>
      <button onClick={() => onChange(value + 1)} aria-label="increase" style={btn}>+</button>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div style={{ margin: "20px 0 10px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>{children}</div>;
}
function Count({ n }: { n: number }) {
  return <span style={{ minWidth: 22, height: 22, padding: "0 6px", borderRadius: 999, background: "var(--marigold)", color: "var(--on-marigold)", fontSize: 12.5, fontWeight: 800, display: "grid", placeItems: "center" }}>{n}</span>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return <div style={{ background: "var(--card)", border: "2px solid var(--line)", borderRadius: 18, padding: "20px 16px", textAlign: "center", fontWeight: 700, color: "var(--ink3)" }}>{children}</div>;
}
const inputStyle: React.CSSProperties = { width: "100%", boxSizing: "border-box", border: "2px solid var(--line)", borderRadius: 14, background: "var(--card2)", color: "var(--ink)", padding: "12px 14px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, outlineColor: "var(--focus)" };
