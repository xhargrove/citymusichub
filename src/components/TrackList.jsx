import { WaveBars } from "./WaveBars";

export function TrackList({
  tracks,
  artistsById,
  color,
  currentTrackId,
  isPlaying,
  onPlayTrack,
  loading,
  searchQuery = "",
  cityLine = "",
  cityName = "",
  showBoardMusicHint = false,
  hubFullyEmpty = false,
}) {
  if (loading) {
    return (
      <div style={{ padding: "40px 0", textAlign: "center" }}>
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="hub-track-skeleton-bar"
            style={{
              height: 56,
              background: "#111",
              borderRadius: 10,
              marginBottom: 6,
              opacity: 1 - i * 0.15,
            }}
          />
        ))}
      </div>
    );
  }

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
                  gap: 0,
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
                      marginLeft: 6,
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
                {artist?.name ?? t.artistName ?? "Unknown stop"} · {t.genre}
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
        <div
          style={{
            padding: hubFullyEmpty && !searchQuery.trim() ? "4px 0 0" : "20px 0 8px",
            borderRadius: 10,
            border: hubFullyEmpty && !searchQuery.trim() ? "none" : `1px solid ${color}22`,
            background: hubFullyEmpty && !searchQuery.trim() ? "transparent" : `${color}06`,
            textAlign: hubFullyEmpty && !searchQuery.trim() ? "left" : "center",
          }}
        >
          {searchQuery.trim() ? (
            <p style={{ margin: 0, fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#666" }}>
              No tracks match your search on this route.
            </p>
          ) : hubFullyEmpty ? (
            <p style={{ margin: 0, fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#555", lineHeight: 1.6 }}>
              Tracks from Supabase will appear in this list after the first upload for this line.
            </p>
          ) : (
            <>
              <p
                style={{
                  margin: "0 0 8px",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 14,
                  color: color,
                }}
              >
                {cityName ? `${cityName} — ${cityLine}` : cityLine || "This line"}
              </p>
              <p style={{ margin: 0, fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#777", lineHeight: 1.6 }}>
                No tracks on this route yet. The hub is live — the line is waiting for its first
                drops.
              </p>
              {showBoardMusicHint && (
                <p style={{ margin: "12px 0 0", fontSize: 11, color: "#555" }}>
                  Open <strong style={{ color }}>Board music</strong> to upload audio for this city.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
