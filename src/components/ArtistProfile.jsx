import { useMemo } from "react";
import { formatPlaysDisplay, parsePlaysToNumber } from "../utils/formatPlays";
import { FollowButton } from "./FollowButton";

function initialsFromName(name) {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ArtistProfile({
  artist,
  cityData,
  cityColor,
  cityLine: cityLineProp,
  setQueueFromTracks,
  currentTrack,
  onClose,
  currentUserProfileId,
  isFollowing,
  onToggleFollow,
}) {
  const city = cityData?.city;
  const cityLine = cityLineProp ?? city?.line ?? "";
  const cityName = city?.name ?? "";

  const artistTracks = useMemo(() => {
    if (!artist) return [];
    return (cityData?.tracks ?? []).filter(
      (t) =>
        t.artistId === artist.id ||
        String(t.artist ?? "").toLowerCase() === artist.name.toLowerCase()
    );
  }, [artist, cityData?.tracks]);

  const totalPlays = useMemo(
    () => artistTracks.reduce((sum, t) => sum + parsePlaysToNumber(t.plays), 0),
    [artistTracks]
  );

  if (!artist) return null;

  const subtitle = artist.genre ?? artist.hood ?? "";
  const isSelf = currentUserProfileId && artist.id === currentUserProfileId;
  const showFollow =
    typeof isFollowing === "function" &&
    typeof onToggleFollow === "function" &&
    currentUserProfileId &&
    !isSelf;

  const playAll = () => {
    if (artistTracks.length === 0) return;
    setQueueFromTracks(artistTracks, { autostart: true, startIndex: 0 });
    onClose();
  };

  const playAtIndex = (i) => {
    setQueueFromTracks(artistTracks, { autostart: true, startIndex: i });
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#0A0A0A",
        zIndex: 200,
        overflowY: "auto",
        paddingBottom: 100,
        animation: "slideIn 0.2s ease both",
      }}
    >
      <div
        style={{
          height: 120,
          background: `linear-gradient(180deg, ${cityColor}33 0%, transparent 100%)`,
          borderBottom: `1px solid ${cityColor}22`,
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            left: 20,
            background: "#111",
            border: "1px solid #2A2A2A",
            color: "#fff",
            borderRadius: 8,
            padding: "7px 14px",
            fontSize: 11,
            fontFamily: "'DM Mono', monospace",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          ← {cityLine}
        </button>

        <div
          style={{
            position: "absolute",
            top: 16,
            right: 20,
            padding: "4px 12px",
            background: `${cityColor}22`,
            border: `1px solid ${cityColor}44`,
            borderRadius: 20,
            fontSize: 10,
            color: cityColor,
            fontFamily: "'DM Mono', monospace",
          }}
        >
          {cityLine} · LOCAL
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 28px" }}>
        <div style={{ marginTop: -40, marginBottom: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 18,
              marginBottom: 20,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                background: `${cityColor}22`,
                border: `3px solid ${cityColor}`,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                fontWeight: 700,
                color: cityColor,
                fontFamily: "'Space Grotesk', sans-serif",
                flexShrink: 0,
              }}
              aria-hidden
            >
              {initialsFromName(artist.name)}
            </div>

            <div style={{ flex: 1, minWidth: 200, paddingBottom: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    fontFamily: "'Space Grotesk', sans-serif",
                    color: "#fafafa",
                  }}
                >
                  {artist.name}
                </span>
                {artist.verified && (
                  <span
                    style={{
                      fontSize: 9,
                      background: cityColor,
                      color: "#000",
                      padding: "2px 8px",
                      borderRadius: 20,
                      fontWeight: 700,
                      letterSpacing: 1,
                      fontFamily: "'DM Mono', monospace",
                    }}
                  >
                    LOCAL ✓
                  </span>
                )}
              </div>
              {subtitle ? (
                <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>{subtitle}</div>
              ) : null}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 10,
                flexShrink: 0,
                alignSelf: "flex-end",
              }}
            >
              {showFollow && (
                <FollowButton
                  artistId={artist.id}
                  isFollowing={isFollowing(artist.id)}
                  onToggle={onToggleFollow}
                  cityColor={cityColor}
                  size="normal"
                />
              )}
              <button
                type="button"
                onClick={playAll}
                disabled={artistTracks.length === 0}
                style={{
                  background: cityColor,
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 20px",
                  color: "#000",
                  fontWeight: 700,
                  fontSize: 12,
                  fontFamily: "'Space Grotesk', sans-serif",
                  letterSpacing: 1,
                  cursor: artistTracks.length > 0 ? "pointer" : "not-allowed",
                  opacity: artistTracks.length > 0 ? 1 : 0.55,
                }}
              >
                ▶ PLAY ALL
              </button>
            </div>
          </div>

          {artist.bio ? (
            <p
              style={{
                margin: "0 0 20px",
                fontFamily: "'DM Mono', monospace",
                fontSize: 13,
                lineHeight: 1.55,
                color: "#888",
                maxWidth: 640,
              }}
            >
              {artist.bio}
            </p>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            background: "#111",
            border: "1px solid #1E1E1E",
            borderRadius: 12,
            overflow: "hidden",
            marginBottom: 24,
          }}
        >
          {[
            { label: "TRACKS", value: artistTracks.length },
            { label: "TOTAL PLAYS", value: formatPlaysDisplay(totalPlays) },
            {
              label: "FOLLOWERS",
              value: formatPlaysDisplay(artist.followers ?? 0),
            },
            {
              label: "STATUS",
              value: artist.verified ? "VERIFIED LOCAL" : "LOCAL ARTIST",
            },
          ].map((s, i, arr) => (
            <div
              key={s.label}
              style={{
                flex: 1,
                padding: "14px 18px",
                borderRight: i < arr.length - 1 ? "1px solid #1E1E1E" : "none",
                minWidth: 0,
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  color: "#444",
                  letterSpacing: 2,
                  marginBottom: 4,
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                {s.label}
              </div>
              <div
                style={{
                  fontSize: 15,
                  color: i === 0 || s.label === "FOLLOWERS" ? cityColor : "#ccc",
                  fontWeight: 500,
                  fontFamily: "'Space Grotesk', sans-serif",
                  wordBreak: "break-word",
                }}
              >
                {s.value}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            fontSize: 10,
            color: "#444",
            letterSpacing: 2,
            marginBottom: 12,
            fontFamily: "'DM Mono', monospace",
          }}
        >
          DISCOGRAPHY — {cityName.toUpperCase()}
        </div>

        {artistTracks.length === 0 ? (
          <div
            style={{
              padding: "40px 20px",
              textAlign: "center",
              color: "#333",
              fontSize: 12,
              fontFamily: "'DM Mono', monospace",
            }}
          >
            No tracks boarded yet. Submit your first track to the {cityLine}.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingBottom: 8 }}>
            {artistTracks.map((track, i) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
                <div
                  key={track.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => playAtIndex(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      playAtIndex(i);
                    }
                  }}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "34px 1fr auto auto",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: `1px solid ${isCurrent ? `${cityColor}44` : "#1a1a1a"}`,
                    background: isCurrent ? `${cityColor}12` : "#111",
                    cursor: "pointer",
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
                  <span
                    style={{
                      color: cityColor,
                      fontSize: 12,
                      pointerEvents: "none",
                    }}
                    aria-hidden
                  >
                    ▶
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
