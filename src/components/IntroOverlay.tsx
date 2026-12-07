import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { publicUrl } from "../lib/publicUrl";

type IntroOverlayProps = {
  onClose: () => void;
};

type VideoState = "loading" | "ready" | "error";

/**
 * Cinematic welcome. The site renders underneath and stays usable: the visitor
 * can skip at any time (button, Escape) and the video never plays audio until
 * they press "Enable sound".
 */
export function IntroOverlay({ onClose }: IntroOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<VideoState>("loading");
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const reducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const close = useCallback(() => {
    setLeaving(true);
    videoRef.current?.pause();
    window.setTimeout(onClose, reducedMotion ? 0 : 520);
  }, [onClose, reducedMotion]);

  // Lock page scroll while the overlay is open and return focus afterwards.
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    skipRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  // Autoplay muted where the browser allows it; never with reduced motion.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    video.muted = true;
    video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [reducedMotion]);

  // Document-level keys so Escape and Tab still work after the visitor clicks the backdrop or video.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); return; }
      if (event.key !== "Tab") return;
      const focusable = rootRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = rootRef.current?.contains(document.activeElement);
      if (!inside) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [close]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setMuted(next);
    if (video.paused) void video.play().then(() => setPlaying(true)).catch(() => undefined);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else { video.pause(); setPlaying(false); }
  };

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !barRef.current || !video.duration) return;
    barRef.current.style.transform = `scaleX(${Math.min(1, video.currentTime / video.duration)})`;
  };

  // Portal to <body>: the routed page sits inside a transformed container, which would break position: fixed.
  return createPortal(
    <div
      ref={rootRef}
      className={`intro-overlay${leaving ? " is-leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-overlay-title"
    >
      <div className="intro-dust" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ "--i": i } as CSSProperties} />)}
      </div>

      <div className="intro-stage">
        <p className="intro-kicker" id="intro-overlay-title"><span className="status-dot" /> WELCOME TO MY DIGITAL UNIVERSE</p>

        <div className="intro-video-frame">
          <video
            ref={videoRef}
            className="intro-video"
            src={publicUrl("videos/wali-intro.mp4")}
            poster={publicUrl("videos/wali-intro-poster.webp")}
            muted
            playsInline
            preload="auto"
            aria-label="Introduction video from Wali Hassan"
            onCanPlay={() => setState("ready")}
            onError={() => setState("error")}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={onTimeUpdate}
            onEnded={close}
          />
          {state === "loading" ? <div className="intro-status" role="status"><span className="intro-spinner" aria-hidden="true" /> Loading introduction…</div> : null}
          {state === "error" ? (
            <div className="intro-status intro-error" role="alert">
              <p>The introduction video could not be loaded.</p>
              <button className="button button-primary" type="button" onClick={close}>Continue to the portfolio</button>
            </div>
          ) : null}
          {state === "ready" && !playing && !leaving ? (
            <button className="intro-play" type="button" onClick={togglePlay} aria-label="Play introduction">▶</button>
          ) : null}
          <span className="intro-progress" aria-hidden="true"><span ref={barRef} /></span>
        </div>

        <div className="intro-controls">
          <button className="button button-primary" type="button" onClick={toggleSound} aria-pressed={!muted} disabled={state === "error"}>
            {muted ? "Enable sound" : "Mute sound"} <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
          </button>
          <button className="button button-quiet" type="button" onClick={close} ref={skipRef}>
            Skip intro <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="intro-hint">Press Esc to skip. Sound stays off until you turn it on.</p>
      </div>
    </div>,
    document.body,
  );
}
