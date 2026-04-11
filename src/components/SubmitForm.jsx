import { useRef, useState } from "react";
import { useSubmitTrack } from "../hooks/useSubmitTrack";

const ACCEPT_TYPES = new Set(["audio/mpeg", "audio/wav", "audio/x-wav", "audio/flac", "audio/x-flac"]);

function isAudioFile(file) {
  if (!file) return false;
  if (ACCEPT_TYPES.has(file.type)) return true;
  const lower = file.name.toLowerCase();
  return /\.(mp3|wav|flac)$/.test(lower);
}

export function SubmitForm({ city, accent, profile, onSuccess }) {
  const [trackTitle, setTrackTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef(null);

  const { submitTrack, uploading, progress, error } = useSubmitTrack();

  const cityColor = accent;
  const cityLine = city.line;
  const cityGenres = city.genres ?? [];

  async function handleSubmit() {
    if (!trackTitle.trim() || !profile) return;
    const result = await submitTrack({
      title: trackTitle,
      genre,
      audioFile,
      profile,
    });
    if (!result.error) {
      setSubmitted(true);
      onSuccess?.(result.data);
      window.setTimeout(() => {
        setSubmitted(false);
        setTrackTitle("");
        setGenre("");
        setAudioFile(null);
      }, 2500);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (isAudioFile(file)) setAudioFile(file);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (isAudioFile(file)) setAudioFile(file);
  }

  if (submitted) {
    return (
      <div
        style={{
          padding: "40px 24px",
          textAlign: "center",
          background: `${cityColor}15`,
          border: `1px solid ${cityColor}44`,
          borderRadius: 14,
          animation: "slideIn 0.2s ease",
        }}
      >
        <div style={{ fontSize: 32, marginBottom: 12 }}>🎵</div>
        <div
          style={{
            fontSize: 15,
            color: cityColor,
            fontWeight: 700,
            fontFamily: "'Space Grotesk', sans-serif",
          }}
        >
          Track Submitted!
        </div>
        <div style={{ fontSize: 11, color: "#666", marginTop: 8 }}>
          You&apos;re on the {cityLine}. Your music is now local transit.
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 480,
        padding: 20,
        borderRadius: 12,
        border: `1px solid ${cityColor}33`,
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
        Music is city-locked. Tracks board under{" "}
        <strong style={{ color: cityColor }}>{profile?.artist_name ?? "your profile"}</strong> on{" "}
        <strong style={{ color: cityColor }}>{city.name}</strong> — {cityLine}. Upload audio to go
        live on this route.
      </p>

      {!profile && (
        <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#ff6b6b", marginBottom: 16 }}>
          Sign in to board tracks.
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label style={labelStyle}>
          Track title
          <input
            value={trackTitle}
            onChange={(e) => setTrackTitle(e.target.value)}
            style={inputStyle(cityColor)}
            placeholder="Local-only single"
            autoComplete="off"
          />
        </label>
        <label style={labelStyle}>
          Genre / line note
          <input
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            style={inputStyle(cityColor)}
            placeholder={cityGenres[0] ? `${cityGenres[0]}, …` : "Trap soul, house, etc."}
            autoComplete="off"
          />
        </label>

        <div>
          <span style={{ ...labelStyle, marginBottom: 8 }}>Audio file</span>
          <div
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileRef.current?.click();
            }}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
            style={{
              border: `1px dashed ${audioFile ? cityColor : `${cityColor}44`}`,
              borderRadius: 8,
              padding: "20px",
              textAlign: "center",
              marginBottom: 4,
              cursor: "pointer",
              transition: "border-color 0.2s",
              background: audioFile ? `${cityColor}08` : "transparent",
            }}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".mp3,.wav,.flac,audio/*"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <div style={{ fontSize: 20, marginBottom: 6 }}>{audioFile ? "✅" : "📁"}</div>
            <div style={{ fontSize: 11, color: audioFile ? cityColor : "#555" }}>
              {audioFile ? audioFile.name : "Drop audio file or tap to browse"}
            </div>
            <div style={{ fontSize: 10, color: "#333", marginTop: 4 }}>MP3, WAV, FLAC · Max 50MB</div>
          </div>
        </div>

        {uploading && (
          <div
            style={{
              height: 3,
              background: "#1A1A1A",
              borderRadius: 2,
              marginBottom: 4,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progress}%`,
                background: cityColor,
                transition: "width 0.3s ease",
              }}
            />
          </div>
        )}

        {error && (
          <div
            style={{
              fontSize: 11,
              color: "#FF4444",
              marginBottom: 4,
              padding: "8px 12px",
              background: "#FF444418",
              borderRadius: 8,
              border: "1px solid #FF444433",
            }}
          >
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!trackTitle.trim() || !profile || uploading}
          style={{
            marginTop: 8,
            width: "100%",
            padding: "14px 18px",
            borderRadius: 10,
            border: "none",
            background: trackTitle.trim() && profile && !uploading ? cityColor : "#1A1A1A",
            color: trackTitle.trim() && profile && !uploading ? "#0a0a0a" : "#444",
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 800,
            fontSize: 13,
            letterSpacing: 1,
            cursor: trackTitle.trim() && profile && !uploading ? "pointer" : "not-allowed",
            textTransform: "uppercase",
            transition: "all 0.15s",
          }}
        >
          {uploading ? `UPLOADING… ${Math.round(progress)}%` : `BOARD THE ${cityLine.toUpperCase()} →`}
        </button>
      </div>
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

function inputStyle(accentColor) {
  return {
    marginTop: 4,
    padding: "12px 12px",
    borderRadius: 6,
    border: `1px solid ${accentColor}22`,
    background: "#0a0a0a",
    color: "#eee",
    fontFamily: "'DM Mono', monospace",
    fontSize: 13,
    outline: "none",
    transition: "border 0.15s",
  };
}
