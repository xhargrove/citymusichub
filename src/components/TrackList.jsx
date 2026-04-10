function WaveBars({ active, color }) {
  const bars = [0, 1, 2, 3, 4];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 18, width: 28 }}>
      {bars.map((i) => (
        <div
          key={i}
          className={active ? "hub-wave-bar" : ""}
          style={{
            width: 3,
            height: active ? 16 : 6,
            borderRadius: 1,
            background: active ? color : "#333",
            transformOrigin: "bottom",
            animationDelay: `${i * 0.08}s`,
            opacity: active ? 1 : 0.35,
            transition: "height 0.2s, background 0.2s",
          }}
        />
      ))}
    </div>
  );
}

export function TrackList({
  tracks,
  artistsById,
  color,
  currentTrackId,
  isPlaying,
  onPlayTrack,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      <div
        style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 10,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: "#555",
          marginBottom: 10,
        }}
      >
        Tracks on this line
      </div>
      {tracks.map((t) => {
        const artist = artistsById.get(t.artistId);
        const active = currentTrackId === t.id && isPlaying;
        const current = currentTrackId === t.id;
        return (
          <button
            type="button"
            key={t.id}
            onClick={() => onPlayTrack(t.id)}
            className={t.isNew ? "hub-slide-in" : undefined}
            style={{
              display: "grid",
              gridTemplateColumns: "32px 1fr auto auto",
              alignItems: "center",
              gap: 12,
              padding: "12px 14px",
              marginBottom: 6,
              textAlign: "left",
              border: `1px solid ${current ? `${color}44` : "#1a1a1a"}`,
              background: current ? `${color}10` : "#111",
              borderRadius: 8,
              cursor: "pointer",
              transition: "all 0.15s",
              color: "#e8e8e8",
              animationDuration: t.isNew ? "0.45s" : undefined,
            }}
          >
            <WaveBars active={current && isPlaying} color={color} />
            <div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  marginBottom: 4,
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 6,
                }}
              >
                <span>{t.title}</span>
                {t.isNew && (
                  <span
                    style={{
                      fontSize: 9,
                      background: color,
                      color: "#000",
                      padding: "1px 6px",
                      borderRadius: 20,
                      fontWeight: 700,
                      letterSpacing: 1,
                    }}
                  >
                    NEW
                  </span>
                )}
              </div>
              <div
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: 11,
                  color: "#777",
                }}
              >
                {artist?.name ?? "Unknown stop"} · {t.genre}
              </div>
            </div>
            <span
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 11,
                color: "#666",
              }}
            >
              {t.plays} plays
            </span>
            <span
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 10,
                color: color,
                opacity: current ? 1 : 0,
              }}
            >
              {active ? "● LIVE" : ""}
            </span>
          </button>
        );
      })}
      {tracks.length === 0 && (
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#666" }}>
          No tracks match your search on this route.
        </div>
      )}
    </div>
  );
}
