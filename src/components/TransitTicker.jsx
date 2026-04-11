export function TransitTicker({ city, accent }) {
  const line = city?.line ?? "";
  const text = city?.ticker ?? "";

  const segmentStyle = {
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    gap: 16,
    paddingRight: 48,
    whiteSpace: "nowrap",
  };

  const labelStyle = {
    fontFamily: "'DM Mono', monospace",
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#888",
  };

  return (
    <div
      style={{
        overflow: "hidden",
        borderBottom: `1px solid ${accent}33`,
        background: `${accent}08`,
        height: 28,
        display: "flex",
        alignItems: "center",
        paddingLeft: 12,
      }}
    >
      <div
        className="hub-ticker-track"
        style={{
          display: "inline-flex",
          width: "max-content",
        }}
      >
        {[0, 1].map((i) => (
          <span key={i} style={segmentStyle}>
            <span style={{ ...labelStyle, color: accent }}>{line}</span>
            <span style={{ opacity: 0.5 }}>│</span>
            <span style={labelStyle}>{text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
