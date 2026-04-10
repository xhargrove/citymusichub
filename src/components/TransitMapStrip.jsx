import { CITIES } from "../data/cities";

export function TransitMapStrip({ cityKeys, selectedCity, onSelectCity, accent }) {
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        flexWrap: "wrap",
        alignItems: "center",
        padding: "12px 0 4px",
      }}
    >
      <span
        style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: 10,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: "#555",
          marginRight: 4,
        }}
      >
        Route map
      </span>
      {cityKeys.map((key) => {
        const c = CITIES[key];
        const active = key === selectedCity;
        return (
          <button
            type="button"
            key={key}
            onClick={() => onSelectCity(key)}
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 12,
              padding: "8px 14px",
              borderRadius: 999,
              border: active ? `2px solid ${accent}` : "1px solid #2a2a2a",
              background: active ? `${accent}18` : "#111",
              color: active ? "#fafafa" : "#888",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {key} · {c.line}
          </button>
        );
      })}
    </div>
  );
}
