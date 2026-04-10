import { useCallback, useRef } from "react";
import { formatTime } from "../utils/timeFormat";

export function NowPlayingBar({
  city,
  accent,
  track,
  artistName,
  isPlaying,
  currentTime,
  duration,
  onToggle,
  onSeekFraction,
  onNext,
  onPrev,
  queuePosition,
  queueLength,
}) {
  const barRef = useRef(null);
  const pct = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const onBarClick = useCallback(
    (e) => {
      const el = barRef.current;
      if (!el || !duration) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const f = rect.width > 0 ? x / rect.width : 0;
      onSeekFraction(f);
    },
    [duration, onSeekFraction]
  );

  const lineLabel = city?.line ?? "";

  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        padding: "12px 16px 16px",
        background: "linear-gradient(180deg, transparent, #0a0a0af2 35%)",
        borderTop: `1px solid ${accent}33`,
      }}
    >
      <div
        style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: "10px 14px",
          borderRadius: 10,
          background: "#111",
          border: `1px solid #1f1f1f`,
          display: "grid",
          gridTemplateColumns: "auto 1fr auto",
          gap: 14,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            onClick={onPrev}
            style={iconBtn}
            aria-label="Previous stop"
          >
            ⏮
          </button>
          <button
            type="button"
            onClick={onToggle}
            style={{
              ...iconBtn,
              width: 44,
              height: 44,
              borderRadius: 999,
              border: `2px solid ${accent}`,
              color: accent,
              fontSize: 16,
            }}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "❚❚" : "▶"}
          </button>
          <button type="button" onClick={onNext} style={iconBtn} aria-label="Next stop">
            ⏭
          </button>
        </div>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 6,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 800,
                  fontSize: 14,
                  color: "#fafafa",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {track ? track.title : "No train boarded — pick a track on this line"}
              </div>
              <div
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: "#666",
                  marginTop: 2,
                }}
              >
                {track ? (
                  <>
                    <span style={{ color: accent }}>{lineLabel}</span>
                    <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
                    {artistName}
                    <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
                    {track.genre}
                  </>
                ) : (
                  "Local route only — select a boarding pass above"
                )}
              </div>
            </div>
            <div
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 10,
                color: "#777",
                flexShrink: 0,
              }}
            >
              {queueLength > 0 ? (
                <>
                  Stop {Math.max(1, queuePosition + 1)} / {queueLength}
                </>
              ) : (
                "—"
              )}
            </div>
          </div>
          <div
            ref={barRef}
            role="slider"
            tabIndex={0}
            aria-valuenow={Math.round(pct * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            onClick={onBarClick}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") onSeekFraction(Math.max(0, pct - 0.05));
              if (e.key === "ArrowRight") onSeekFraction(Math.min(1, pct + 0.05));
            }}
            style={{
              height: 6,
              borderRadius: 4,
              background: "#222",
              cursor: track ? "pointer" : "default",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${pct * 100}%`,
                background: accent,
                borderRadius: 4,
                pointerEvents: "none",
                transition: "width 0.08s linear",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 4,
              fontFamily: "'DM Mono', monospace",
              fontSize: 10,
              color: "#555",
            }}
          >
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const iconBtn = {
  width: 36,
  height: 36,
  borderRadius: 8,
  border: "1px solid #2a2a2a",
  background: "#161616",
  color: "#ccc",
  cursor: "pointer",
  fontSize: 14,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.15s",
};
