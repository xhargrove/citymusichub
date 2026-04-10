export function ArtistGrid({ artists, color, onOpenProfile }) {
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
                    border: `1px solid ${color}55`,
                    color,
                    background: `${color}12`,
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
      {artists.length === 0 && (
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#666" }}>
          No artists match your search on this route.
        </div>
      )}
    </div>
  );
}
