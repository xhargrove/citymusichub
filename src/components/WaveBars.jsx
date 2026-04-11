export function WaveBars({ active, color }) {
  const bars = [0, 1, 2, 3, 4];
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 18, width: 28 }}>
      {bars.map((i) => (
        <div
          key={i}
          className={active ? "hub-wave-bar" : ""}
          style={{
            width: 3,
            height: active ? 16 : 6,
            borderRadius: 1,
            background: active ? color : "#333",
            transformOrigin: "bottom",
            animationDelay: `${i * 0.08}s`,
            opacity: active ? 1 : 0.35,
            transition: "height 0.2s, background 0.2s",
          }}
        />
      ))}
    </div>
  );
}
