export default function Filters({ maxMinutes, setMaxMinutes }) {
  return (
    <div style={{ marginBottom: 14, border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>Filters</div>

      <label style={{ display: "block" }}>
        Max drive time: <strong>{maxMinutes} minutes</strong>
        <input
          type="range"
          min={10}
          max={360}
          step={5}
          value={maxMinutes}
          onChange={(e) => setMaxMinutes(Number(e.target.value))}
          style={{ width: "100%" }}
        />
      </label>

      <div style={{ opacity: 0.7, fontSize: 13 }}>
        (We’ll add team / stadium / start-time window next, using the same pattern.)
      </div>
    </div>
  );
}