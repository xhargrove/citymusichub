import { useCallback, useRef } from "react";
import { formatTime } from "../utils/timeFormat";
import { WaveBars } from "./WaveBars";

const controlBtn = {
  background: "none",
  border: "none",
  color: "#666",
  cursor: "pointer",
  fontSize: 14,
  padding: 4,
  transition: "color 0.15s",
};

export function NowPlayingBar({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  queue,
  queueIndex,
  cityColor,
  cityLine,
  togglePlay,
  playPrev,
  playNext,
  seekTo,
  playbackError,
  onDismissPlaybackError,
}) {
  const seekRef = useRef(null);
  const hasTrack = Boolean(currentTrack);
  const failed = Boolean(playbackError);
  const pct = failed || duration <= 0 ? 0 : Math.min(1, currentTime / duration);

  const onSeekClick = useCallback(
    (e) => {
      const el = seekRef.current;
      if (!el || failed || !duration || !hasTrack) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const f = rect.width > 0 ? x / rect.width : 0;
      seekTo(f * duration);
    },
    [duration, failed, hasTrack, seekTo]
  );

  const handleNext = useCallback(() => {
    playNext();
  }, [playNext]);

  const posLabel =
    queue.length > 0 && queueIndex >= 0 ? `${queueIndex + 1} / ${queue.length}` : "—";

  const active = hasTrack && isPlaying && !failed;

  return (
    <div
      className={hasTrack ? "hub-slide-in" : undefined}
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        background: "#0a0a0a",
        borderTop: `1px solid ${failed ? "#ff444444" : `${cityColor}33`}`,
        animationDuration: hasTrack ? "0.35s" : undefined,
      }}
    >
      {failed && playbackError && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            padding: "8px 16px",
            background: "#ff444418",
            borderBottom: "1px solid #ff444433",
            fontSize: 11,
            color: "#ff8a8a",
            fontFamily: "'DM Mono', monospace",
            lineHeight: 1.45,
          }}
        >
          <span style={{ flex: 1 }}>{playbackError}</span>
          {typeof onDismissPlaybackError === "function" && (
            <button
              type="button"
              onClick={onDismissPlaybackError}
              style={{
                background: "none",
                border: "1px solid #ff444455",
                color: "#ffaaaa",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 10,
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              Dismiss
            </button>
          )}
        </div>
      )}
      {/* Full-width seek: 3px line, taller hit target */}
      <div
        ref={seekRef}
        role="slider"
        tabIndex={0}
        aria-valuenow={Math.round(pct * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        onClick={onSeekClick}
        onKeyDown={(e) => {
          if (failed || !duration || !hasTrack) return;
          if (e.key === "ArrowLeft") seekTo(Math.max(0, currentTime - 5));
          if (e.key === "ArrowRight") seekTo(Math.min(duration, currentTime + 5));
        }}
        style={{
          position: "relative",
          height: 12,
          cursor: hasTrack && duration && !failed ? "pointer" : "default",
          background: "#151515",
          opacity: failed ? 0.65 : 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: "#222",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct * 100}%`,
              background: failed ? "#553333" : cityColor,
              transition: "width 0.25s linear",
            }}
          />
        </div>
      </div>

      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "12px 24px 16px",
          display: "grid",
          gridTemplateColumns: "auto auto 1fr auto auto",
          gap: 14,
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button type="button" onClick={playPrev} style={controlBtn} aria-label="Previous track">
            ⏮
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={!hasTrack && queue.length === 0}
            style={{
              ...controlBtn,
              width: 34,
              height: 34,
              background: cityColor,
              borderRadius: "50%",
              color: "#000",
              fontSize: 12,
              opacity: hasTrack || queue.length > 0 ? 1 : 0.45,
            }}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "⏸" : "▶"}
          </button>
          <button type="button" onClick={handleNext} style={controlBtn} aria-label="Next track">
            ⏭
          </button>
        </div>

        <WaveBars active={active} color={cityColor} />

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <span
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
              {hasTrack ? currentTrack.title : "No track — pick one on this line"}
            </span>
            {hasTrack && (
              <span
                style={{
                  fontSize: 10,
                  color: "#444",
                  fontFamily: "'DM Mono', monospace",
                  flexShrink: 0,
                }}
              >
                {failed ? "— / —" : `${formatTime(currentTime)} / ${formatTime(duration)}`}
              </span>
            )}
          </div>
          <div
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 10,
              letterSpacing: 1,
              color: "#666",
              marginTop: 4,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {hasTrack ? (
              <>
                {currentTrack.artist}
                {currentTrack.genre ? (
                  <>
                    <span style={{ margin: "0 6px", opacity: 0.4 }}>·</span>
                    {currentTrack.genre}
                  </>
                ) : null}
              </>
            ) : (
              "Local route only"
            )}
          </div>
        </div>

        <span style={{ fontSize: 10, color: "#333", fontFamily: "'DM Mono', monospace" }}>
          {posLabel}
        </span>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 10px",
            background: `${cityColor}18`,
            border: `1px solid ${cityColor}33`,
            borderRadius: 20,
            fontSize: 10,
            color: cityColor,
            fontFamily: "'DM Mono', monospace",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: cityColor,
              display: "inline-block",
              flexShrink: 0,
            }}
          />
          {cityLine}
        </div>
      </div>
    </div>
  );
}
