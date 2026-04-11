import { useState } from "react";
import { CITIES, CITY_KEYS } from "../data/cities";

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [artistName, setArtistName] = useState("");
  const [genre, setGenre] = useState("");
  const [cityId, setCityId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const selectedCity = cityId ? CITIES[cityId] : null;

  async function handleSubmit() {
    setError("");
    setLoading(true);

    if (mode === "signup") {
      if (!cityId) {
        setError("Choose your city to board.");
        setLoading(false);
        return;
      }
      if (!artistName.trim()) {
        setError("Enter your artist name.");
        setLoading(false);
        return;
      }
      const { error: signUpError } = await onAuth.signUp({
        email,
        password,
        artistName,
        genre,
        cityId,
      });
      if (signUpError) setError(signUpError.message);
      else setSuccess(true);
    } else {
      const { error: signInError } = await onAuth.signIn({ email, password });
      if (signInError) setError(signInError.message);
    }

    setLoading(false);
  }

  const inputStyle = (filled) => ({
    width: "100%",
    background: "#0D0D0D",
    border: `1px solid ${filled ? (selectedCity?.color || "#555") + "55" : "#222"}`,
    borderRadius: 8,
    padding: "11px 14px",
    color: "#fff",
    fontSize: 13,
    fontFamily: "'DM Mono', monospace",
    outline: "none",
    transition: "border-color 0.2s",
    marginBottom: 14,
  });

  const labelStyle = {
    fontSize: 10,
    color: "#555",
    letterSpacing: 2,
    display: "block",
    marginBottom: 6,
  };

  if (success) {
    return (
      <div style={outerStyle}>
        <div style={cardStyle}>
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🎵</div>
            <div
              style={{
                fontSize: 16,
                color: selectedCity?.color,
                fontWeight: 700,
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              You&apos;re on the {selectedCity?.line}
            </div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 8, lineHeight: 1.6 }}>
              Check your email to confirm your account.
              <br />
              Then log in to board the {selectedCity?.name} hub.
            </div>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setSuccess(false);
              }}
              style={ctaStyle(selectedCity?.color || "#fff")}
            >
              GO TO LOGIN
            </button>
          </div>
        </div>
      </div>
    );
  }

  const genrePlaceholder =
    selectedCity?.genres?.length > 0 ? selectedCity.genres[0] : "Your genre...";

  return (
    <div style={outerStyle}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            fontFamily: "'Space Grotesk', sans-serif",
            letterSpacing: -1,
          }}
        >
          🚇 City Music Hub
        </div>
        <div style={{ fontSize: 12, color: "#444", marginTop: 6 }}>Local transit for local artists</div>
      </div>

      <div style={cardStyle}>
        <div style={{ display: "flex", borderBottom: "1px solid #1E1E1E", marginBottom: 24 }}>
          {["login", "signup"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError("");
              }}
              style={{
                flex: 1,
                background: "none",
                border: "none",
                padding: "12px",
                fontSize: 11,
                letterSpacing: 1,
                color: mode === m ? selectedCity?.color || "#fff" : "#444",
                borderBottom:
                  mode === m ? `2px solid ${selectedCity?.color || "#fff"}` : "2px solid transparent",
                cursor: "pointer",
                fontFamily: "'DM Mono', monospace",
                marginBottom: -1,
                transition: "all 0.15s",
              }}
            >
              {m === "login" ? "LOG IN" : "SIGN UP"}
            </button>
          ))}
        </div>

        {mode === "signup" && (
          <>
            <label style={labelStyle}>CHOOSE YOUR CITY</label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 8,
                marginBottom: 20,
              }}
            >
              {CITY_KEYS.map((key) => {
                const c = CITIES[key];
                const isSelected = cityId === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCityId(key)}
                    style={{
                      background: isSelected ? `${c.color}22` : "#111",
                      border: `1px solid ${isSelected ? c.color : "#222"}`,
                      borderRadius: 10,
                      padding: "10px 8px",
                      cursor: "pointer",
                      transition: "all 0.15s",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        background: c.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#fff",
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}
                    >
                      {key}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        color: isSelected ? c.color : "#555",
                        fontFamily: "'DM Mono', monospace",
                      }}
                    >
                      {c.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {cityId && (
              <div
                style={{
                  padding: "8px 12px",
                  background: `${selectedCity.color}12`,
                  border: `1px solid ${selectedCity.color}33`,
                  borderRadius: 8,
                  marginBottom: 16,
                  fontSize: 10,
                  color: selectedCity.color,
                  lineHeight: 1.5,
                }}
              >
                ⚠ You are boarding the {selectedCity.line}. This cannot be changed after signup.
              </div>
            )}

            <label style={labelStyle}>ARTIST NAME</label>
            <input
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              placeholder="Your name in the city..."
              style={inputStyle(artistName)}
            />

            <label style={labelStyle}>GENRE</label>
            <input
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder={genrePlaceholder}
              style={inputStyle(genre)}
            />
          </>
        )}

        <label style={labelStyle}>EMAIL</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          type="email"
          autoComplete="email"
          style={inputStyle(email)}
        />

        <label style={labelStyle}>PASSWORD</label>
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          style={inputStyle(password)}
        />

        {error && (
          <div
            style={{
              fontSize: 11,
              color: "#FF4444",
              marginBottom: 14,
              padding: "8px 12px",
              background: "#FF444418",
              borderRadius: 8,
              border: "1px solid #FF444433",
            }}
          >
            {error}
          </div>
        )}

        <button type="button" onClick={handleSubmit} disabled={loading} style={ctaStyle(selectedCity?.color || "#fff", loading)}>
          {loading
            ? "LOADING..."
            : mode === "signup"
              ? `BOARD THE ${selectedCity?.line?.toUpperCase() || "LINE"} →`
              : "LOG IN →"}
        </button>

        {mode === "signup" && (
          <div style={{ fontSize: 10, color: "#333", textAlign: "center", marginTop: 12 }}>
            By signing up you confirm you are a local artist in your chosen city
          </div>
        )}
      </div>
    </div>
  );
}

const outerStyle = {
  minHeight: "100vh",
  background: "#0A0A0A",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 20px",
  fontFamily: "'DM Mono', monospace",
  color: "#F0F0F0",
};

const cardStyle = {
  width: "100%",
  maxWidth: 420,
  background: "#111",
  border: "1px solid #1E1E1E",
  borderRadius: 16,
  padding: 28,
};

const ctaStyle = (color, disabled) => ({
  width: "100%",
  padding: "13px",
  background: disabled ? "#1A1A1A" : color,
  border: "none",
  borderRadius: 10,
  color: disabled ? "#444" : "#000",
  fontSize: 13,
  fontWeight: 700,
  fontFamily: "'Space Grotesk', sans-serif",
  cursor: disabled ? "not-allowed" : "pointer",
  letterSpacing: 1,
  transition: "all 0.2s",
  marginTop: 4,
});
