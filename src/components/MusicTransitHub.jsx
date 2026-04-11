import { useCallback, useEffect, useMemo, useState } from "react";
import { CITIES, CITY_KEYS } from "../data/cities";
import { useArtists } from "../hooks/useArtists";
import { useFollows } from "../hooks/useFollows";
import { normalizeCityKey, useCity } from "../hooks/useCity";
import { usePlayer } from "../hooks/usePlayer";
import { useTracks } from "../hooks/useTracks";
import { formatPlaysDisplay, parsePlaysToNumber } from "../utils/formatPlays";
import { ArtistGrid } from "./ArtistGrid";
import { ArtistProfile } from "./ArtistProfile";
import { NowPlayingBar } from "./NowPlayingBar";
import { SubmitForm } from "./SubmitForm";
import { TrackList } from "./TrackList";
import { TransitMapStrip } from "./TransitMapStrip";
import { TransitTicker } from "./TransitTicker";

export function MusicTransitHub({ initialCity = "ATL", profile = null, onSignOut }) {
  const { selectedCity, setCity, cityData, cityKeys } = useCity(normalizeCityKey(initialCity));
  const { tracks: remoteTracks, loading: tracksLoading, error: tracksError, refetch } =
    useTracks(selectedCity);
  const { artists: cityArtists, loading: artistsLoading, refetch: refetchArtists } =
    useArtists(selectedCity);
  const { toggleFollow, isFollowing } = useFollows(profile?.id, selectedCity, {
    onFollowChange: refetchArtists,
  });
  const cityLocked = Boolean(profile?.city_id && CITY_KEYS.includes(profile.city_id));
  const hubCityKeys = cityLocked ? [normalizeCityKey(profile.city_id)] : cityKeys;

  const onPlayCounted = useCallback(() => {
    refetch();
    refetchArtists();
  }, [refetch, refetchArtists]);

  const player = usePlayer(onPlayCounted);
  const { setQueueFromTracks } = player;
  const [activeTab, setActiveTab] = useState("listen");
  const [searchQuery, setSearchQuery] = useState("");
  const [profileArtistId, setProfileArtistId] = useState(null);

  const city = cityData.city;
  const accent = city.color;

  const hubCityData = useMemo(
    () => ({
      ...cityData,
      tracks: remoteTracks,
      artists: cityArtists,
    }),
    [cityData, remoteTracks, cityArtists]
  );

  const handleSelectCity = useCallback(
    (key) => {
      if (cityLocked && profile?.city_id && key !== profile.city_id) return;
      setCity(key);
      setProfileArtistId(null);
      setSearchQuery("");
    },
    [cityLocked, profile, setCity]
  );

  useEffect(() => {
    setQueueFromTracks(remoteTracks, null, { autostart: false });
  }, [selectedCity, remoteTracks, setQueueFromTracks]);

  const artistsById = useMemo(() => {
    const m = new Map();
    cityArtists.forEach((a) => m.set(a.id, a));
    return m;
  }, [cityArtists]);

  const q = searchQuery.trim().toLowerCase();
  const filteredTracks = useMemo(() => {
    if (!q) return remoteTracks;
    return remoteTracks.filter((t) => {
      const artist = artistsById.get(t.artistId);
      const name = artist?.name ?? t.artistName ?? "";
      return (
        t.title.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        name.toLowerCase().includes(q)
      );
    });
  }, [remoteTracks, q, artistsById]);

  const filteredArtists = useMemo(() => {
    if (!q) return cityArtists;
    return cityArtists.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.hood.toLowerCase().includes(q) ||
        a.genre?.toLowerCase().includes(q) ||
        a.bio.toLowerCase().includes(q)
    );
  }, [cityArtists, q]);

  const lineTotalPlays = useMemo(
    () => remoteTracks.reduce((sum, t) => sum + parsePlaysToNumber(t.plays), 0),
    [remoteTracks]
  );

  const statsItems = useMemo(
    () => [
      { label: "ARTISTS", value: String(cityArtists.length) },
      { label: "TRACKS", value: String(remoteTracks.length) },
      { label: "TOTAL PLAYS", value: formatPlaysDisplay(lineTotalPlays) },
      { label: "GENRE HUB", value: city.genres?.[0] ?? "—" },
    ],
    [cityArtists.length, remoteTracks.length, lineTotalPlays, city.genres]
  );

  const emptyHubNoSearch =
    !tracksLoading &&
    !artistsLoading &&
    remoteTracks.length === 0 &&
    cityArtists.length === 0 &&
    !q;

  const profileArtist = profileArtistId ? artistsById.get(profileArtistId) : null;

  const nowPlayingBarTrack = useMemo(() => {
    const t = player.currentTrack;
    if (!t) return null;
    return {
      title: t.title,
      artist: artistsById.get(t.artistId)?.name ?? t.artistName ?? "Unknown stop",
      genre: t.genre,
    };
  }, [player.currentTrack, artistsById]);

  const nowPlayingCityLine = useMemo(() => {
    const ck = player.currentTrack?.cityKey;
    if (ck && CITIES[ck]?.line) return CITIES[ck].line;
    return city.line;
  }, [player.currentTrack?.cityKey, city.line]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0a",
        color: "#e8e8e8",
        fontFamily: "'DM Mono', monospace",
        paddingBottom: 120,
      }}
    >
      <TransitTicker city={city} accent={accent} />

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "16px 16px 0" }}>
        <header style={{ marginBottom: 16 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <h1
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 800,
                  fontSize: 26,
                  margin: "0 0 6px",
                  letterSpacing: -0.5,
                  color: "#fafafa",
                }}
              >
                City Music Transit Hub
              </h1>
              <p style={{ margin: 0, fontSize: 12, color: "#777", maxWidth: 520, lineHeight: 1.5 }}>
                Local routes only — no global feed. Pick a line, ride the stops, board new music in
                your city.
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: 10,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: "#555",
                }}
              >
                Switch line
              </span>
              <select
                value={selectedCity}
                disabled={cityLocked}
                onChange={(e) => handleSelectCity(e.target.value)}
                style={{
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: `1px solid ${accent}44`,
                  background: "#111",
                  color: "#eee",
                  fontFamily: "'DM Mono', monospace",
                  fontSize: 12,
                  cursor: cityLocked ? "default" : "pointer",
                  opacity: cityLocked ? 0.85 : 1,
                }}
              >
                {hubCityKeys.map((key) => (
                  <option key={key} value={key}>
                    {CITIES[key].name} — {CITIES[key].line}
                  </option>
                ))}
              </select>
              {typeof onSignOut === "function" && (
                <button
                  type="button"
                  onClick={() => onSignOut()}
                  style={{
                    background: "none",
                    border: "1px solid #222",
                    color: "#555",
                    borderRadius: 8,
                    padding: "7px 12px",
                    fontSize: 11,
                    fontFamily: "'DM Mono', monospace",
                    cursor: "pointer",
                  }}
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>

          <TransitMapStrip
            cityKeys={hubCityKeys}
            selectedCity={selectedCity}
            onSelectCity={handleSelectCity}
            accent={accent}
          />

          <div
            style={{
              marginTop: 12,
              padding: "12px 14px",
              borderRadius: 10,
              border: `1px solid ${accent}22`,
              background: `${accent}08`,
              display: "flex",
              flexWrap: "wrap",
              gap: 20,
              alignItems: "flex-start",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: "#555",
                  marginBottom: 4,
                }}
              >
                Active line
              </div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: 16 }}>
                <span style={{ color: accent }}>{city.line}</span>
                <span style={{ color: "#666", margin: "0 8px" }}>·</span>
                <span style={{ color: "#ccc" }}>{city.name}</span>
              </div>
              <div style={{ fontSize: 11, color: "#777", marginTop: 4 }}>{city.neighborhood}</div>
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 20,
                justifyContent: "flex-end",
              }}
            >
              {statsItems.map((s) => (
                <div key={s.label} style={{ textAlign: "right", minWidth: 88 }}>
                  <div
                    style={{
                      fontSize: 10,
                      letterSpacing: 2,
                      textTransform: "uppercase",
                      color: "#555",
                      marginBottom: 4,
                    }}
                  >
                    {s.label}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: accent }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            {["listen", "board"].map((tab) => (
              <button
                type="button"
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: "10px 16px",
                  borderRadius: 8,
                  border:
                    activeTab === tab ? `2px solid ${accent}` : "1px solid #2a2a2a",
                  background: activeTab === tab ? `${accent}14` : "#111",
                  color: activeTab === tab ? "#fafafa" : "#888",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {tab === "listen" ? "Listen & map" : "Board music"}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 14 }}>
            <label
              style={{
                display: "block",
                fontSize: 10,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: "#555",
                marginBottom: 6,
              }}
            >
              Search this city only
            </label>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Track, artist, genre, neighborhood…"
              style={{
                width: "100%",
                maxWidth: 400,
                boxSizing: "border-box",
                padding: "12px 12px",
                borderRadius: 8,
                border: "1px solid #2a2a2a",
                background: "#111",
                color: "#eee",
                fontFamily: "'DM Mono', monospace",
                fontSize: 13,
                outline: "none",
              }}
            />
            {tracksError && (
              <p
                style={{
                  margin: "10px 0 0",
                  fontSize: 11,
                  color: "#ff6b6b",
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                Could not load tracks: {tracksError}
              </p>
            )}
          </div>
        </header>

        <div key={selectedCity + activeTab} className="hub-slide-in">
          {activeTab === "listen" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              {emptyHubNoSearch && (
                <div
                  style={{
                    padding: "14px 16px",
                    borderRadius: 12,
                    border: `1px solid ${accent}33`,
                    background: `${accent}08`,
                  }}
                >
                  <p style={{ margin: 0, fontSize: 12, color: "#888", lineHeight: 1.65 }}>
                    <strong style={{ color: accent }}>
                      {city.name} — {city.line}
                    </strong>{" "}
                    is live. This city hub has no tracks and no artist profiles in the database yet
                    — you are still on a real route.
                  </p>
                  {profile && (
                    <p style={{ margin: "10px 0 0", fontSize: 11, color: "#666" }}>
                      Switch to <strong style={{ color: accent }}>Board music</strong> to upload the
                      first audio for this line (city-locked to your profile).
                    </p>
                  )}
                </div>
              )}
              <TrackList
                tracks={filteredTracks}
                artistsById={artistsById}
                color={accent}
                currentTrackId={player.currentTrackId}
                isPlaying={player.isPlaying}
                onPlayTrack={(id) => player.playTrack(id)}
                loading={tracksLoading}
                searchQuery={searchQuery}
                cityLine={city.line}
                cityName={city.name}
                showBoardMusicHint={Boolean(profile)}
                hubFullyEmpty={emptyHubNoSearch}
              />
              <ArtistGrid
                artists={filteredArtists}
                artistCount={cityArtists.length}
                color={accent}
                cityColor={accent}
                cityLine={city.line}
                cityName={city.name}
                hubFullyEmpty={emptyHubNoSearch}
                loading={artistsLoading}
                onOpenProfile={(id) => setProfileArtistId(id)}
                currentUserProfileId={profile?.id}
                isFollowing={isFollowing}
                onToggleFollow={toggleFollow}
              />
            </div>
          ) : (
            <SubmitForm
              city={city}
              accent={accent}
              profile={profile}
              onSuccess={() => {
                refetch();
                refetchArtists();
              }}
            />
          )}
        </div>
      </div>

      <NowPlayingBar
        currentTrack={nowPlayingBarTrack}
        isPlaying={player.isPlaying}
        currentTime={player.currentTime}
        duration={player.duration}
        queue={player.queue}
        queueIndex={player.queueIndex}
        cityColor={accent}
        cityLine={nowPlayingCityLine}
        togglePlay={() => player.togglePlay()}
        playPrev={() => player.playPrev()}
        playNext={() => player.playNext()}
        seekTo={(seconds) => player.seekToTime(seconds)}
        playbackError={player.playbackError}
        onDismissPlaybackError={player.clearPlaybackError}
      />

      {profileArtist && (
        <ArtistProfile
          artist={profileArtist}
          cityData={hubCityData}
          cityColor={accent}
          cityLine={city.line}
          setQueueFromTracks={player.setQueueFromTracks}
          currentTrack={player.currentTrack}
          onClose={() => setProfileArtistId(null)}
          currentUserProfileId={profile?.id}
          isFollowing={isFollowing}
          onToggleFollow={toggleFollow}
        />
      )}
    </div>
  );
}
