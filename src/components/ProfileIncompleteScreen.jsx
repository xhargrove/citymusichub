/**
 * Shown when the user is signed in but the profiles row is missing or could not be loaded.
 * Not a substitute for AuthScreen (signed-out). See App.jsx routing.
 */
export default function ProfileIncompleteScreen({
  variant,
  fetchErrorMessage,
  canRepairFromMetadata,
  repairBusy,
  onRetryFetch,
  onRepairFromMetadata,
  onSignOut,
}) {
  const isFetchError = variant === "fetch_error";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0A0A0A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        fontFamily: "'DM Mono', monospace",
        color: "#e8e8e8",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#111",
          border: "1px solid #2a2a2a",
          borderRadius: 16,
          padding: 28,
        }}
      >
        <h1
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 800,
            fontSize: 18,
            margin: "0 0 12px",
            color: "#fafafa",
          }}
        >
          {isFetchError ? "Could not load your profile" : "Profile not found"}
        </h1>
        <p style={{ margin: "0 0 16px", fontSize: 12, color: "#888", lineHeight: 1.6 }}>
          {isFetchError ? (
            <>
              You are signed in, but the app could not read your row in the{" "}
              <code style={{ color: "#aaa" }}>profiles</code> table. Check your connection and
              Supabase configuration, then try again.
            </>
          ) : (
            <>
              You are signed in, but there is no matching row in <code style={{ color: "#aaa" }}>profiles</code>.
              That usually means the signup trigger did not run or signup metadata was incomplete.
            </>
          )}
        </p>
        {isFetchError && fetchErrorMessage && (
          <p
            style={{
              margin: "0 0 16px",
              fontSize: 11,
              color: "#ff6b6b",
              padding: "10px 12px",
              background: "#ff444418",
              borderRadius: 8,
              border: "1px solid #ff444433",
              wordBreak: "break-word",
            }}
          >
            {fetchErrorMessage}
          </p>
        )}
        {!isFetchError && canRepairFromMetadata && (
          <p style={{ margin: "0 0 12px", fontSize: 11, color: "#777", lineHeight: 1.5 }}>
            Your account still has signup metadata. You can create your profile row from that data
            (same fields the signup trigger would have used).
          </p>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {onRetryFetch && (
            <button
              type="button"
              onClick={onRetryFetch}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                border: "1px solid #444",
                background: "#1a1a1a",
                color: "#eee",
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              Retry loading profile
            </button>
          )}
          {!isFetchError && canRepairFromMetadata && onRepairFromMetadata && (
            <button
              type="button"
              disabled={repairBusy}
              onClick={onRepairFromMetadata}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                border: "none",
                background: repairBusy ? "#333" : "#e8e8e8",
                color: repairBusy ? "#666" : "#0a0a0a",
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 12,
                cursor: repairBusy ? "not-allowed" : "pointer",
              }}
            >
              {repairBusy ? "Creating profile…" : "Create profile from signup data"}
            </button>
          )}
          {!isFetchError && !canRepairFromMetadata && (
            <p style={{ margin: 0, fontSize: 11, color: "#555", lineHeight: 1.5 }}>
              To continue, sign out and complete signup again with a city and artist name, or ask
              your project admin to inspect the <code>on_auth_user_created</code> trigger in
              Supabase.
            </p>
          )}
          <button
            type="button"
            onClick={onSignOut}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 10,
              border: "1px solid #333",
              background: "transparent",
              color: "#666",
              fontFamily: "'DM Mono', monospace",
              fontSize: 11,
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
