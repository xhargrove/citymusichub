import { formatPlaysDisplay } from "../utils/formatPlays";
import { FollowButton } from "./FollowButton";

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
  currentUserProfileId,
  isFollowing,
  onToggleFollow,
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
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 12,
        }}
      >
        {artists.map((a) => {
          const isSelf = currentUserProfileId && a.id === currentUserProfileId;
          const showFollow =
            typeof isFollowing === "function" &&
            typeof onToggleFollow === "function" &&
            currentUserProfileId &&
            !isSelf;

          return (
            <div
              key={a.id}
              style={{
                padding: 16,
                borderRadius: 12,
                border: `1px solid #1e1e1e`,
                background: "#111",
                textAlign: "left",
                transition: "border-color 0.2s",
              }}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => onOpenProfile(a.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenProfile(a.id);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      background: `${accent}22`,
                      border: `2px solid ${accent}44`,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      fontWeight: 700,
                      color: accent,
                      fontFamily: "'Space Grotesk', sans-serif",
                      flexShrink: 0,
                    }}
                    aria-hidden
                  >
                    {a.avatar}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        flexWrap: "wrap",
                        fontFamily: "'Space Grotesk', sans-serif",
                        color: "#f5f5f5",
                      }}
                    >
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {a.name}
                      </span>
                      {a.verified && (
                        <span
                          style={{
                            fontFamily: "'DM Mono', monospace",
                            fontSize: 8,
                            letterSpacing: 1,
                            fontWeight: 600,
                            padding: "2px 6px",
                            borderRadius: 20,
                            background: accent,
                            color: "#000",
                            flexShrink: 0,
                          }}
                        >
                          LOCAL
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>{a.genre}</div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 14, marginBottom: 12, flexWrap: "wrap" }}>
                  {[
                    { label: "PLAYS", value: formatPlaysDisplay(a.plays), col: accent },
                    { label: "TRACKS", value: a.trackCount ?? a.tracks ?? 0, col: "#ccc" },
                    { label: "FOLLOWERS", value: formatPlaysDisplay(a.followers ?? 0), col: "#ccc" },
                  ].map((s) => (
                    <div key={s.label}>
                      <div
                        style={{
                          fontSize: 9,
                          color: "#444",
                          letterSpacing: 1,
                          fontFamily: "'DM Mono', monospace",
                        }}
                      >
                        {s.label}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: s.col,
                          fontWeight: 600,
                          fontFamily: "'Space Grotesk', sans-serif",
                        }}
                      >
                        {s.value}
                      </div>
                    </div>
                  ))}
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
              </div>

              {showFollow && (
                <div style={{ marginTop: 12 }} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                  <FollowButton
                    artistId={a.id}
                    isFollowing={isFollowing(a.id)}
                    onToggle={onToggleFollow}
                    cityColor={accent}
                    size="small"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
