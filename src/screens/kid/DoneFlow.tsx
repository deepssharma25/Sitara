/* KID — Done flow: the signature completion moment. Three beats:
   camera → flash → celebrate, then the task goes to `awaiting` (+½ star now,
   full star on adult verify).

   The prototype's camera was mocked. Here it is real: we open the device
   camera via getUserMedia and grab a frame on the shutter. If the camera is
   unavailable or denied (desktop without a webcam, permission blocked), we
   fall back to a native file/photo picker (`capture="environment"` uses the
   rear camera on mobile). Either way we end up with a real image Blob that the
   caller uploads to storage. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Task } from "@/domain/types";
import { Icon, Glyph, Tara, Burst } from "@/icons";
import { ChunkyButton, HalfStar, useLoc } from "@/components/ui";
import { useT, useQuote } from "@/i18n";

type Beat = "camera" | "flash" | "celebrate";
const MASCOT = "Tara";

interface DoneFlowProps {
  task: Task;
  kidName?: string;
  onCancel: () => void;
  onComplete: (photo: Blob) => Promise<void>;
}

export function DoneFlow({ task, kidName, onCancel, onComplete }: DoneFlowProps) {
  const t = useT();
  const L = useLoc();
  const cheer = useQuote("celebrate", kidName);
  const [beat, setBeat] = useState<Beat>("camera");
  const [preview, setPreview] = useState<string | null>(null);
  const [useFileFallback, setUseFileFallback] = useState(false);
  const [saving, setSaving] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const blobRef = useRef<Blob | null>(null);
  const finishTimer = useRef<number | null>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // Open the live camera when we enter the camera beat.
  useEffect(() => {
    if (beat !== "camera" || useFileFallback) return;
    let cancelled = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera api");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        // No webcam / permission denied → switch to the file picker.
        if (!cancelled) setUseFileFallback(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [beat, useFileFallback]);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      stopStream();
      if (finishTimer.current) window.clearTimeout(finishTimer.current);
      if (preview) URL.revokeObjectURL(preview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function acceptBlob(blob: Blob) {
    blobRef.current = blob;
    setPreview(URL.createObjectURL(blob));
    stopStream();
    setBeat("flash");
    // Flash (~500ms) then celebrate; celebrate auto-advances after ~3.4s.
    window.setTimeout(() => setBeat("celebrate"), 700);
    finishTimer.current = window.setTimeout(() => {
      void finish();
    }, 700 + 3400);
  }

  // Grab a frame from the live video into a JPEG Blob.
  function snap() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => blob && acceptBlob(blob), "image/jpeg", 0.85);
  }

  function onFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) acceptBlob(file);
  }

  async function finish() {
    if (saving || !blobRef.current) return;
    if (finishTimer.current) window.clearTimeout(finishTimer.current);
    setSaving(true);
    try {
      await onComplete(blobRef.current);
    } catch {
      // Upload failed — let the child close anyway; a full app would surface a retry.
      setSaving(false);
      onCancel();
    }
  }

  function cancel() {
    stopStream();
    onCancel();
  }

  const title = L(task.title);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "var(--scrim)", display: "grid", placeItems: "center", padding: 18 }}>
      <div className="anim-popin" style={{ position: "relative", width: "min(440px, 96vw)", background: "var(--card)", borderRadius: 34, padding: "24px 22px", boxShadow: "var(--shadow)" }}>
        {beat === "camera" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 23, lineHeight: 1.1 }}>
                  {t("done.snapTitle")}
                </div>
                <div style={{ color: "var(--ink2)", fontWeight: 700, fontSize: 14, marginTop: 3 }}>{title}</div>
              </div>
              <button onClick={cancel} aria-label={t("done.cancel")} style={{ border: "2px solid var(--line)", cursor: "pointer", width: 42, height: 42, borderRadius: "50%", background: "var(--card2)", color: "var(--ink2)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <Glyph name="x" size={18} />
              </button>
            </div>

            <div style={{ marginTop: 16, height: 250, borderRadius: 26, border: "3px dashed var(--ink3)", background: "var(--photo)", display: "grid", placeItems: "center", position: "relative", overflow: "hidden" }}>
              {!useFileFallback ? (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", background: "var(--card)", borderRadius: 999, padding: "4px 14px", fontWeight: 800, fontSize: 12, color: "var(--ink2)", border: "1px solid var(--line)" }}>
                    {t("done.pointAtWork")}
                  </div>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: 16 }}>
                  <div className="anim-floaty">
                    <Icon name={task.icon} size={110} />
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{ marginTop: 6, cursor: "pointer", border: "2px solid var(--teal)", background: "var(--teal-soft)", color: "var(--teal-text)", fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 14, borderRadius: 999, padding: "8px 16px" }}
                  >
                    {t("done.choosePhoto")}
                  </button>
                </div>
              )}
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={onFilePicked} style={{ display: "none" }} />

            <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
              <button
                onClick={() => (useFileFallback ? fileInputRef.current?.click() : snap())}
                aria-label={t("done.takePhoto")}
                className="chunky"
                style={{ border: "6px solid var(--marigold)", cursor: "pointer", width: 84, height: 84, borderRadius: "50%", background: "var(--card)", ["--btn-deep" as string]: "var(--marigold-deep)", boxShadow: "0 5px 0 var(--marigold-deep)", display: "grid", placeItems: "center", color: "var(--ink2)", transition: "transform .12s, box-shadow .12s" }}
              >
                <Glyph name="camera" size={34} />
              </button>
            </div>
          </>
        )}

        {beat === "flash" && (
          <>
            <div style={{ height: 340, display: "grid", placeItems: "center" }}>
              <div className="anim-popin" style={{ transform: "rotate(-4deg)", background: "#FFFDF6", border: "1px solid rgba(122,86,44,.25)", borderRadius: 10, padding: "10px 10px 30px", boxShadow: "0 14px 30px rgba(56,35,10,.25)" }}>
                <div style={{ width: 190, height: 170, borderRadius: 6, background: "var(--photo)", display: "grid", placeItems: "center", overflow: "hidden" }}>
                  {preview ? (
                    <img src={preview} alt="Your finished chore" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <Icon name={task.icon} size={110} />
                  )}
                </div>
                <div style={{ textAlign: "center", marginTop: 8, fontFamily: "'Baloo 2', cursive", fontWeight: 700, color: "#77614C", fontSize: 14 }}>click! ✦</div>
              </div>
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "#FFFFFF", animation: "flashIn .5s ease-out both", pointerEvents: "none" }} />
          </>
        )}

        {beat === "celebrate" && (
          <div style={{ position: "relative", textAlign: "center", padding: "8px 0 2px" }}>
            <Burst />
            <div className="anim-popin tara-glow" style={{ display: "inline-block" }}>
              <Tara mood="cheer" size={140} />
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 6 }}>
              <span style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 44, lineHeight: 1 }}>+½</span>
              <HalfStar size={44} />
            </div>
            <div style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 800, fontSize: 22, marginTop: 8 }}>
              {t("done.tellingGrownUp", { mascot: MASCOT })}
            </div>
            <div style={{ color: "var(--ink2)", fontWeight: 700, fontSize: 14.5, marginTop: 4 }}>
              {t("done.fullStarLands")}
            </div>
            <div style={{ marginTop: 10, background: "var(--marigold-soft)", borderRadius: 14, padding: "8px 12px", fontWeight: 800, fontSize: 13, color: "var(--marigold-deep)" }}>
              {cheer}
            </div>
            <ChunkyButton onClick={finish} disabled={saving} style={{ marginTop: 14, width: "100%", borderRadius: 999, padding: 14, minHeight: 56, fontSize: 21, opacity: saving ? 0.7 : 1 }}>
              {saving ? t("done.saving") : t("done.yay")}
            </ChunkyButton>
          </div>
        )}
      </div>
    </div>
  );
}
