export function ArtistGrid({
  artists,
  artistCount = 0,
  color,
  cityColor,
  cityLine = "",
  cityName = "",
  hubFullyEmpty = false,
  loading,
  onOpenProfile,
}) {
  const accent = cityColor ?? color;

  if (loading) {
    return (
      <div>
        <div
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 10,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#555",
            marginBottom: 12,
          }}
        >
          Stops (artists)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="hub-track-skeleton-bar"
              style={{
                height: 110,
                background: "#111",
                borderRadius: 12,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!loading && artistCount === 0) {
    if (hubFullyEmpty) {
      return (
        <div>
          <div
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 10,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#555",
              marginBottom: 12,
            }}
          >
            Stops (artists)
          </div>
          <p style={{ margin: 0, fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#555", lineHeight: 1.6 }}>
            Artist profiles come from Supabase <code style={{ color: "#666" }}>profiles</code> for this
            city — they will show here after artists sign up on this line.
          </p>
        </div>
      );
    }
    return (
      <div>
        <div
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 10,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#555",
            marginBottom: 12,
          }}
        >
          Stops (artists)
        </div>
        <div
          style={{
            padding: "48px 20px",
            textAlign: "center",
            color: "#555",
            fontSize: 12,
            lineHeight: 1.7,
            borderRadius: 10,
            border: `1px solid ${accent}22`,
            background: `${accent}06`,
          }}
        >
          {cityName || cityLine ? (
            <p style={{ margin: "0 0 10px", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, color: accent }}>
              {cityName ? `${cityName} — ${cityLine}` : cityLine}
            </p>
          ) : null}
          <p style={{ margin: 0, fontFamily: "'DM Mono', monospace" }}>
            No artist profiles on this line yet — same city, same route, no roster until someone
            boards.
          </p>
          <p style={{ margin: "14px 0 0", color: accent, fontWeight: 700 }}>Be the first stop.</p>
        </div>
      </div>
    );
  }

  if (!loading && artistCount > 0 && artists.length === 0) {
    return (
      <div>
        <div
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 10,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#555",
            marginBottom: 12,
          }}
        >
          Stops (artists)
        </div>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#666" }}>
          No artists match your search on this route.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 10,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: "#555",
          marginBottom: 12,
        }}
      >
        Stops (artists)
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: 12,
        }}
      >
        {artists.map((a) => (
          <button
            type="button"
            key={a.id}
            onClick={() => onOpenProfile(a.id)}
            style={{
              padding: 16,
              borderRadius: 10,
              border: `1px solid #1a1a1a`,
              background: "#111",
              textAlign: "left",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 800,
                  fontSize: 15,
                  color: "#f5f5f5",
                }}
              >
                {a.name}
              </span>
              {a.verified && (
                <span
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 8,
                    letterSpacing: 1.5,
                    fontWeight: 500,
                    padding: "4px 8px",
                    borderRadius: 4,
                    border: `1px solid ${accent}55`,
                    color: accent,
                    background: `${accent}12`,
                    whiteSpace: "nowrap",
                  }}
                >
                  LOCAL ✓
                </span>
              )}
            </div>
            <div
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 10,
                color: "#666",
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              {a.hood}
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: "'DM Mono', monospace",
                fontSize: 11,
                lineHeight: 1.45,
                color: "#888",
              }}
            >
              {a.bio}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
