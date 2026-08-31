/* PARENT — Settings: household members, appearance (theme), kid-screen
   language, a house-rule reminder, and sign out. English-only. */
import { useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useSettings } from "@/app/SettingsProvider";
import { useAppData } from "@/app/AppDataProvider";
import type { ThemeMode } from "@/domain/types";
import { LANGUAGES, useT, type StringKey } from "@/i18n";
import { Icon, Glyph } from "@/icons";
import { PERMISSION_KEYS, permissionsFor } from "@/domain/permissions";

const THEMES: { id: ThemeMode; key: StringKey }[] = [
  { id: "light", key: "p.settings.themeLight" },
  { id: "dark", key: "p.settings.themeDark" },
  { id: "system", key: "p.settings.themeAuto" },
];

export function Settings() {
  const t = useT();
  const { signOut } = useAuth();
  const { theme, setTheme, lang, setLang, actingAdultId, setActingAdultId } = useSettings();
  const { kids, adults, actingAdult } = useAppData();

  return (
    <div style={{ marginTop: 6, maxWidth: 640 }}>
      <h1 style={{ margin: 0, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 26 }}>{t("p.nav.profile")}</h1>

      {/* Who is using the app — drives BOTH language and permissions */}
      <Card title={t("p.settings.whoUsing")}>
        <p style={{ margin: "0 0 10px", fontWeight: 700, fontSize: 12.5, color: "var(--ink3)" }}>
          {t("p.settings.whoUsingSub")}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "var(--grid2)", gap: 8 }}>
          {adults.map((a) => {
            const active = a.id === (actingAdultId ?? actingAdult?.id);
            return (
              <button
                key={a.id}
                onClick={() => setActingAdultId(a.id)}
                aria-pressed={active}
                style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", textAlign: "left", borderRadius: 16, padding: "10px 12px", minHeight: 56, border: `2px solid ${active ? "var(--marigold)" : "var(--line)"}`, background: active ? "var(--marigold-soft)" : "var(--card)" }}
              >
                <span style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--card2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <Icon name={a.avatar} size={30} />
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15 }}>{a.name}</span>
                  <span style={{ display: "block", fontWeight: 700, fontSize: 11.5, color: "var(--ink3)" }}>{t(("p.role." + a.role) as StringKey)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Roles are permissions, not labels — spell out what each one may do */}
      <Card title={t("p.settings.household")}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {adults.map((a) => (
            <div key={a.id}>
              <MemberRow avatar={a.avatar} name={a.name} role={t(("p.role." + a.role) as StringKey)} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 5, paddingLeft: 46 }}>
                {PERMISSION_KEYS.filter((k) => permissionsFor(a.role)[k]).map((k) => (
                  <span key={k} style={{ background: "var(--good-soft)", color: "var(--good-strong)", borderRadius: 999, padding: "2px 9px", fontWeight: 800, fontSize: 10.5 }}>
                    {t(("p.perm." + k) as StringKey)}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {kids.map((k) => (
            <MemberRow key={k.id} avatar={k.avatar} name={k.name} role={t("p.role.kid")} />
          ))}
        </div>
      </Card>

      {/* Optional per-child PIN so an older child's screens stay private */}
      <Card title={t("p.settings.pinTitle")}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {kids.map((k) => (
            <PinRow key={k.id} kidId={k.id} name={k.name} avatar={k.avatar} hasPin={!!k.pin} />
          ))}
        </div>
      </Card>

      <Card title={t("p.settings.appearance")}>
        <Segmented options={THEMES.map((th) => ({ id: th.id, label: t(th.key) }))} value={theme} onChange={setTheme} />
      </Card>

      <Card title={t("p.settings.langForMe")}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 110px), 1fr))", gap: 8 }}>
          {LANGUAGES.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                aria-pressed={active}
                style={{ minHeight: 52, cursor: "pointer", borderRadius: 14, border: `2px solid ${active ? "var(--marigold)" : "var(--line)"}`, background: active ? "var(--marigold-soft)" : "var(--card)", color: "var(--ink)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: "6px 8px" }}
              >
                <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15 }}>{l.native}</span>
                <span style={{ fontWeight: 700, fontSize: 10.5, color: "var(--ink3)" }}>{l.english}</span>
              </button>
            );
          })}
        </div>
        <p style={{ margin: "10px 0 0", fontWeight: 700, fontSize: 12.5, color: "var(--ink3)" }}>
          {actingAdult ? t("p.settings.langForMeSub", { name: actingAdult.name }) : t("p.settings.languageNote")}
        </p>
      </Card>

      <div style={{ marginTop: 14, display: "flex", gap: 12, alignItems: "center", background: "var(--marigold-soft)", border: "2px solid var(--line)", borderRadius: 20, padding: 16 }}>
        <Glyph name="star" size={24} />
        <div style={{ fontWeight: 800, fontSize: 13.5, color: "var(--ink2)" }}>
          {t("p.settings.houseRule")}
        </div>
      </div>

      <button
        onClick={signOut}
        style={{ marginTop: 16, width: "100%", minHeight: 52, cursor: "pointer", border: "2px solid var(--line)", borderRadius: 16, background: "var(--card)", color: "var(--redo-strong)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16 }}
      >
        {t("p.settings.logout")}
      </button>
    </div>
  );
}

function PinRow({ kidId, name, avatar, hasPin }: { kidId: string; name: string; avatar: Parameters<typeof Icon>[0]["name"]; hasPin: boolean }) {
  const t = useT();
  const { setKidPin } = useAppData();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState("");

  async function save() {
    if (val.length !== 4) return;
    await setKidPin(kidId, val);
    setEditing(false);
    setVal("");
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", background: "var(--card2)", borderRadius: 16, padding: "10px 12px" }}>
      <span style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--card)", display: "grid", placeItems: "center", flexShrink: 0 }}>
        <Icon name={avatar} size={28} />
      </span>
      <span style={{ flex: 1, minWidth: 80, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 15 }}>{name}</span>
      {editing ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            value={val}
            onChange={(e) => setVal(e.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            autoFocus
            placeholder="1234"
            aria-label={t("p.settings.pinFor", { name })}
            style={{ width: 84, letterSpacing: 6, textAlign: "center", border: "2px solid var(--line)", borderRadius: 12, background: "var(--card)", color: "var(--ink)", padding: "8px 10px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16 }}
          />
          <button onClick={save} disabled={val.length !== 4} className="chunky" style={{ cursor: "pointer", border: "none", borderRadius: 12, minHeight: 40, padding: "0 12px", background: val.length === 4 ? "var(--marigold)" : "var(--card)", color: val.length === 4 ? "var(--on-marigold)" : "var(--ink3)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 13.5, ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: val.length === 4 ? "0 3px 0 var(--marigold-deep)" : "none" }}>
            {t("p.settings.pinSave")}
          </button>
        </div>
      ) : hasPin ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontWeight: 800, fontSize: 12.5, color: "var(--good-strong)" }}>{t("p.settings.pinOn")}</span>
          <button onClick={() => setKidPin(kidId, "")} style={{ cursor: "pointer", border: "2px solid var(--line)", borderRadius: 12, background: "var(--card)", color: "var(--ink2)", padding: "6px 10px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5 }}>
            {t("p.settings.pinRemove")}
          </button>
        </div>
      ) : (
        <button onClick={() => setEditing(true)} style={{ cursor: "pointer", border: "2px dashed var(--line)", borderRadius: 12, background: "var(--card)", color: "var(--ink2)", padding: "6px 12px", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 12.5 }}>
          {t("p.settings.setPin")}
        </button>
      )}
    </div>
  );
}

function MemberRow({ avatar, name, role }: { avatar: Parameters<typeof Icon>[0]["name"]; name: string; role: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--card2)", display: "grid", placeItems: "center" }}>
        <Icon name={avatar} size={32} />
      </span>
      <div style={{ flex: 1, fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16 }}>{name}</div>
      <span style={{ fontWeight: 800, fontSize: 12, color: "var(--ink3)", background: "var(--card2)", borderRadius: 999, padding: "4px 11px" }}>{role}</span>
    </div>
  );
}

function Segmented<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            style={{ flex: 1, minHeight: 46, cursor: "pointer", borderRadius: 14, border: `2px solid ${active ? "var(--marigold)" : "var(--line)"}`, background: active ? "var(--marigold-soft)" : "var(--card)", color: "var(--ink)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14.5 }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 14, background: "var(--card)", border: "2px solid var(--line)", borderRadius: 20, padding: 16, boxShadow: "var(--shadow-sm)" }}>
      <h2 style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 16, margin: "0 0 12px" }}>{title}</h2>
      {children}
    </div>
  );
}
