import { useEffect, useRef, useState } from "react";

export function SubmitForm({ city, accent, selectedCity, addTrackToCity }) {
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [artist, setArtist] = useState("");
  const [status, setStatus] = useState(null);
  const statusClearRef = useRef(null);

  useEffect(() => {
    return () => {
      if (statusClearRef.current != null) window.clearTimeout(statusClearRef.current);
    };
  }, []);

  const handleBoard = () => {
    if (!title.trim() || !artist.trim()) {
      setStatus({ type: "err", text: "Route name and artist stop are required to board." });
      return;
    }

    const newTrack = {
      id: Date.now(),
      title: title.trim(),
      artist: artist.trim(),
      genre: genre.trim() || "Unsigned",
      duration: "?:??",
      plays: "0",
      isNew: true,
    };

    addTrackToCity(selectedCity, newTrack);

    setStatus({
      type: "ok",
      text: `Boarded on ${city.line} — your stop is live at the top of the route.`,
    });
    setTitle("");
    setArtist("");
    setGenre("");
    if (statusClearRef.current != null) window.clearTimeout(statusClearRef.current);
    statusClearRef.current = window.setTimeout(() => {
      setStatus(null);
      statusClearRef.current = null;
    }, 4200);
  };

  return (
    <div
      style={{
        maxWidth: 480,
        padding: 20,
        borderRadius: 12,
        border: `1px solid ${accent}33`,
        background: "#111",
      }}
    >
      <h2
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 800,
          fontSize: 20,
          margin: "0 0 8px",
          color: "#fafafa",
        }}
      >
        Board this line
      </h2>
      <p
        style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 11,
          color: "#777",
          lineHeight: 1.5,
          margin: "0 0 20px",
        }}
      >
        Music is city-locked. You may only submit to{" "}
        <strong style={{ color: accent }}>{city.name}</strong> — {city.line}. No transfers to other
        hubs in this release.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label style={labelStyle}>
          Artist / stop name
          <input
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            style={inputStyle(accent)}
            placeholder="e.g. Peachtree Static"
            autoComplete="off"
          />
        </label>
        <label style={labelStyle}>
          Track title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={inputStyle(accent)}
            placeholder="Local-only single"
            autoComplete="off"
          />
        </label>
        <label style={labelStyle}>
          Genre / line note
          <input
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            style={inputStyle(accent)}
            placeholder="Trap soul, house, etc."
            autoComplete="off"
          />
        </label>
        <button
          type="button"
          onClick={handleBoard}
          style={{
            marginTop: 8,
            padding: "14px 18px",
            borderRadius: 8,
            border: `1px solid ${accent}55`,
            background: accent,
            color: "#0a0a0a",
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 800,
            fontSize: 13,
            letterSpacing: 1,
            cursor: "pointer",
            textTransform: "uppercase",
            transition: "all 0.15s",
          }}
        >
          Board the {city.line}
        </button>
      </div>
      {status && (
        <p
          style={{
            marginTop: 16,
            fontFamily: "'DM Mono', monospace",
            fontSize: 11,
            color: status.type === "ok" ? accent : "#ff6b6b",
          }}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}

const labelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontFamily: "'DM Mono', monospace",
  fontSize: 10,
  letterSpacing: 2,
  textTransform: "uppercase",
  color: "#555",
};

function inputStyle(accent) {
  return {
    marginTop: 4,
    padding: "12px 12px",
    borderRadius: 6,
    border: `1px solid ${accent}22`,
    background: "#0a0a0a",
    color: "#eee",
    fontFamily: "'DM Mono', monospace",
    fontSize: 13,
    outline: "none",
    transition: "border 0.15s",
  };
}
