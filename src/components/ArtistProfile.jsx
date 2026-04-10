export function ArtistProfile({
  artist,
  cityData,
  cityColor,
  setQueueFromTracks,
  currentTrack,
  onClose,
}) {
  if (!artist) return null;
  const artistTracks = (cityData?.tracks ?? []).filter(
    (t) =>
      t.artistId === artist.id ||
      String(t.artist ?? "").toLowerCase() === artist.name.toLowerCase()
  );

  const playAll = () => {
    setQueueFromTracks(artistTracks, artistTracks[0]?.id ?? null, { autostart: true });
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "#0a0a0af5",
        overflow: "auto",
        padding: "24px 16px 120px",
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <button
          type="button"
          onClick={onClose}
          style={{
            marginBottom: 20,
            padding: "10px 14px",
            borderRadius: 8,
            border: `1px solid ${cityColor}44`,
            background: "#111",
            color: "#ddd",
            fontFamily: "'DM Mono', monospace",
            fontSize: 11,
            letterSpacing: 1,
            cursor: "pointer",
          }}
        >
          ← Back to line map
        </button>

        <div
          style={{
            padding: 24,
            borderRadius: 14,
            border: `1px solid ${cityColor}33`,
            background: "#111",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <h1
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 800,
                  fontSize: 28,
                  margin: 0,
                  color: "#fafafa",
                }}
              >
                {artist.name}
              </h1>
              {artist.verified && (
                <span
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 9,
                    letterSpacing: 2,
                    padding: "6px 10px",
                    borderRadius: 4,
                    border: `1px solid ${cityColor}55`,
                    color: cityColor,
                    background: `${cityColor}12`,
                  }}
                >
                  LOCAL ✓
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={playAll}
              disabled={artistTracks.length === 0}
              style={{
                background: cityColor,
                border: "none",
                borderRadius: 8,
                padding: "9px 18px",
                color: "#000",
                fontWeight: 700,
                fontSize: 12,
                fontFamily: "'Space Grotesk', sans-serif",
                letterSpacing: 1,
                cursor: artistTracks.length > 0 ? "pointer" : "not-allowed",
                opacity: artistTracks.length > 0 ? 1 : 0.6,
              }}
            >
              ▶ PLAY ALL
            </button>
          </div>
          <p
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              color: "#777",
              letterSpacing: 1,
              margin: "12px 0 8px",
            }}
          >
            {artist.hood} · {cityData?.city?.line}
          </p>
          <p
            style={{
              margin: 0,
              fontFamily: "'DM Mono', monospace",
              fontSize: 13,
              lineHeight: 1.55,
              color: "#aaa",
            }}
          >
            {artist.bio}
          </p>
          <div
            style={{
              marginTop: 14,
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
              fontFamily: "'DM Mono', monospace",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#666",
            }}
          >
            <span>Tracks: {artistTracks.length}</span>
            <span>Local route only</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {artistTracks.map((track, i) => {
            const isCurrent = currentTrack?.id === track.id;
            return (
              <div
                key={track.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "34px 1fr auto auto",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: `1px solid ${isCurrent ? `${cityColor}44` : "#1a1a1a"}`,
                  background: isCurrent ? `${cityColor}12` : "#111",
                }}
              >
                <span
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 10,
                    color: "#666",
                    letterSpacing: 1,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontWeight: 700,
                      fontSize: 14,
                      color: "#f1f1f1",
                    }}
                  >
                    {track.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "'DM Mono', monospace",
                      fontSize: 10,
                      color: "#666",
                      letterSpacing: 1,
                      marginTop: 2,
                    }}
                  >
                    {track.genre}
                  </div>
                </div>
                <span
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 10,
                    color: "#777",
                  }}
                >
                  {track.duration ?? "?:??"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQueueFromTracks(artistTracks, track.id, { autostart: true });
                    onClose();
                  }}
                  style={{
                    border: `1px solid ${cityColor}44`,
                    background: `${cityColor}14`,
                    color: cityColor,
                    borderRadius: 6,
                    width: 28,
                    height: 28,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                  aria-label={`Play ${track.title}`}
                >
                  ▶
                </button>
              </div>
            );
          })}
          {artistTracks.length === 0 && (
            <div
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 12,
                color: "#666",
              }}
            >
              No tracks on this route yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
