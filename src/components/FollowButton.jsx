export function FollowButton({ artistId, isFollowing, onToggle, cityColor, disabled, size = "normal" }) {
  const isSmall = size === "small";

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        void onToggle(artistId);
      }}
      disabled={disabled}
      style={{
        background: isFollowing ? `${cityColor}22` : cityColor,
        border: `1px solid ${isFollowing ? `${cityColor}55` : cityColor}`,
        borderRadius: isSmall ? 20 : 8,
        padding: isSmall ? "4px 12px" : "8px 16px",
        color: isFollowing ? cityColor : "#000",
        fontSize: isSmall ? 10 : 11,
        fontWeight: 700,
        fontFamily: "'Space Grotesk', sans-serif",
        letterSpacing: 1,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.15s",
        flexShrink: 0,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {isFollowing ? "FOLLOWING ✓" : "+ FOLLOW"}
    </button>
  );
}
