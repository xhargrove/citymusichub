export function TransitTicker({ city, accent }) {
  const text = city?.ticker ?? "";
  return (
    <div
      style={{
        overflow: "hidden",
        borderBottom: `1px solid ${accent}33`,
        background: `${accent}08`,
        height: 28,
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        className="hub-ticker-track"
        style={{
          whiteSpace: "nowrap",
          fontFamily: "'DM Mono', monospace",
          fontSize: 10,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: "#888",
          paddingLeft: 12,
        }}
      >
        <span style={{ color: accent }}>{city?.line ?? ""}</span>
        <span style={{ margin: "0 16px", opacity: 0.5 }}>│</span>
        {text}
        <span style={{ margin: "0 16px", opacity: 0.5 }}>│</span>
        {text}
      </div>
    </div>
  );
}
