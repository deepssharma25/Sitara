/* Sign in — passwordless email OTP. Step 1 collects the email and sends a code;
   step 2 verifies the 4-digit (demo) / 6-digit (Supabase) code. Real send/verify
   run through AuthProvider → authService. Edge cases from the spec are handled:
   empty/invalid email, empty/short code, wrong code (shake + clear), resend
   throttle (30s), "change email" reset, and in-flight disabled states. */
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { DEMO_CODE, isDemoAuth } from "@/auth/authService";
import { DEMO_EMAIL } from "@/domain/seed";
import { Glyph, Tara } from "@/icons";
import { ChunkyButton } from "@/components/ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_LEN = isDemoAuth ? 4 : 6;
const RESEND_SECONDS = 30;

type Step = "email" | "code";

export function AuthScreen() {
  const { sendCode, verifyCode } = useAuth();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  // Resend countdown.
  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  async function handleSend() {
    const value = email.trim();
    if (!value) return setError("Enter your email address first");
    if (!EMAIL_RE.test(value)) return setError("Hmm, that doesn't look like a valid email address");
    setBusy(true);
    setError(null);
    try {
      await sendCode(value);
      setStep("code");
      setCode("");
      setResendIn(RESEND_SECONDS);
      setTimeout(() => codeRef.current?.focus(), 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't send the code — try again");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify(value = code) {
    if (value.length < CODE_LEN) return setError(`Enter all ${CODE_LEN} digits of the code`);
    setBusy(true);
    setError(null);
    try {
      await verifyCode(email, value);
      // On success the AuthProvider session flips and App swaps to the app shell.
    } catch (e) {
      setCode("");
      setError(e instanceof Error ? e.message : "That code isn't right — try again");
      setBusy(false);
    }
  }

  function onCodeChange(v: string) {
    const digits = v.replace(/\D/g, "").slice(0, CODE_LEN);
    setCode(digits);
    setError(null);
    if (digits.length === CODE_LEN) handleVerify(digits); // auto-submit
  }

  async function handleResend() {
    if (resendIn > 0 || busy) return;
    setCode("");
    setError(null);
    setResendIn(RESEND_SECONDS);
    await sendCode(email);
  }

  const card: React.CSSProperties = {
    marginTop: 18,
    background: "var(--card)",
    border: "2px solid var(--line)",
    borderRadius: 26,
    padding: "20px 18px",
    boxShadow: "var(--shadow)",
  };

  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        maxWidth: 430,
        margin: "0 auto",
        padding: "24px 20px 60px",
        minHeight: "calc(100vh - 60px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {step === "email" ? (
        <div className="anim-fadeup">
          <div style={{ textAlign: "center" }}>
            <div className="anim-floaty tara-glow" style={{ display: "inline-block" }}>
              <Tara mood="happy" size={128} />
            </div>
            <h1 style={{ margin: "8px 0 0", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 34, lineHeight: 1.08 }}>
              Welcome to Sitara
            </h1>
            <p style={{ margin: "7px auto 0", maxWidth: 300, fontWeight: 700, fontSize: 15, color: "var(--ink2)", lineHeight: 1.45 }}>
              One home. Little quests. Shiny stars for the whole family.
            </p>
          </div>

          <div style={card}>
            <label htmlFor="sitara-email" style={{ display: "block", fontWeight: 800, fontSize: 13, color: "var(--ink2)" }}>
              Email address
            </label>
            <input
              id="sitara-email"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="you@example.com"
              style={{
                width: "100%",
                boxSizing: "border-box",
                marginTop: 8,
                border: "2px solid var(--line)",
                borderRadius: 15,
                background: "var(--card2)",
                color: "var(--ink)",
                padding: "13px 14px",
                fontFamily: "'Baloo 2', cursive",
                fontWeight: 800,
                fontSize: 18,
                outlineColor: "var(--focus)",
              }}
            />

            {error && <ErrorNote message={error} />}

            <ChunkyButton
              onClick={handleSend}
              disabled={busy}
              style={{ marginTop: 14, width: "100%", minHeight: 56, borderRadius: 999, fontSize: 19, opacity: busy ? 0.7 : 1 }}
            >
              {busy ? "Sending…" : "Get code →"}
            </ChunkyButton>

            {isDemoAuth && (
              <>
                <Divider label="Trying the demo?" />
                <button
                  onClick={() => {
                    setEmail(DEMO_EMAIL);
                    setError(null);
                  }}
                  style={{
                    cursor: "pointer",
                    width: "100%",
                    minHeight: 48,
                    border: "2px dashed var(--teal)",
                    borderRadius: 15,
                    background: "var(--teal-soft)",
                    color: "var(--teal-text)",
                    fontFamily: "'Baloo 2', cursive",
                    fontWeight: 800,
                    fontSize: 14.5,
                  }}
                >
                  Use the demo family's email ({DEMO_EMAIL})
                </button>
                <div style={{ marginTop: 10, textAlign: "center", fontWeight: 700, fontSize: 12, color: "var(--ink3)", lineHeight: 1.45 }}>
                  No backend configured — the demo code is <strong>{DEMO_CODE}</strong>. No password, just a code.
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="anim-fadeup">
          <div style={{ textAlign: "center" }}>
            <div className="anim-floaty tara-glow" style={{ display: "inline-block" }}>
              <Tara mood="wait" size={118} />
            </div>
            <h1 style={{ margin: "6px 0 0", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 30, lineHeight: 1.1 }}>
              Enter the code
            </h1>
            <p style={{ margin: "6px 0 0", fontWeight: 700, fontSize: 14.5, color: "var(--ink2)" }}>
              Sent to <strong style={{ color: "var(--ink)" }}>{email}</strong>
            </p>
            <button
              onClick={() => {
                setStep("email");
                setCode("");
                setError(null);
                setResendIn(0);
              }}
              style={{
                cursor: "pointer",
                marginTop: 7,
                minHeight: 38,
                border: "none",
                borderRadius: 999,
                padding: "6px 14px",
                background: "transparent",
                color: "var(--teal-text)",
                fontWeight: 800,
                fontSize: 13.5,
                textDecoration: "underline",
              }}
            >
              Wrong email? Change it
            </button>
          </div>

          <div style={{ ...card, marginTop: 16 }}>
            <label htmlFor="sitara-code" style={{ display: "block", textAlign: "center", fontWeight: 800, fontSize: 13, color: "var(--ink2)" }}>
              {CODE_LEN}-digit code
            </label>
            <input
              id="sitara-code"
              ref={codeRef}
              type="tel"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => onCodeChange(e.target.value)}
              placeholder={"•".repeat(CODE_LEN)}
              style={{
                display: "block",
                width: CODE_LEN > 4 ? 240 : 200,
                margin: "10px auto 0",
                boxSizing: "border-box",
                border: "2px solid var(--line)",
                borderRadius: 18,
                background: "var(--card2)",
                color: "var(--ink)",
                padding: "13px 0 13px 14px",
                fontFamily: "'Baloo 2', cursive",
                fontWeight: 800,
                fontSize: 32,
                letterSpacing: 14,
                textAlign: "center",
                outlineColor: "var(--focus)",
              }}
            />
            {isDemoAuth && (
              <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--marigold-soft)", borderRadius: 999, padding: "6px 14px", fontWeight: 800, fontSize: 12.5, color: "var(--warn-strong)" }}>
                  ✦ Psst — the demo code is {DEMO_CODE}
                </span>
              </div>
            )}

            {error && <ErrorNote message={error} center />}

            <ChunkyButton
              onClick={() => handleVerify()}
              disabled={busy}
              style={{ marginTop: 14, width: "100%", minHeight: 56, borderRadius: 999, fontSize: 19, opacity: busy ? 0.7 : 1 }}
            >
              {busy ? "Checking…" : "Verify"}
            </ChunkyButton>

            <button
              onClick={handleResend}
              disabled={resendIn > 0 || busy}
              style={{
                cursor: resendIn > 0 ? "default" : "pointer",
                marginTop: 10,
                width: "100%",
                minHeight: 44,
                border: "none",
                borderRadius: 999,
                background: "transparent",
                color: resendIn > 0 ? "var(--ink3)" : "var(--teal-text)",
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorNote({ message, center }: { message: string; center?: boolean }) {
  return (
    <div
      role="alert"
      className="anim-shake"
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: center ? "center" : "flex-start",
        gap: 7,
        marginTop: 10,
        color: "var(--redo-strong)",
        fontWeight: 800,
        fontSize: 13.5,
        lineHeight: 1.35,
        animation: "shake .3s ease",
      }}
    >
      <Glyph name="warn" size={17} />
      {message}
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0 12px" }}>
      <span style={{ flex: 1, height: 2, background: "var(--line)" }} />
      <span style={{ fontWeight: 800, fontSize: 11.5, color: "var(--ink3)", letterSpacing: 1, textTransform: "uppercase" }}>
        {label}
      </span>
      <span style={{ flex: 1, height: 2, background: "var(--line)" }} />
    </div>
  );
}
