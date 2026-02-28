import { useMemo, useState } from "react";

export default function LocationManager({ locations, selectedId, onSelect, onAdd, onRemove }) {
  const [show, setShow] = useState(false);
  const [label, setLabel] = useState("");
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");

  const selected = useMemo(
    () => locations.find((l) => l.id === selectedId) ?? locations[0],
    [locations, selectedId]
  );

  function submit(e) {
    e.preventDefault();
    const la = Number(lat);
    const lo = Number(lon);
    if (!label.trim() || !Number.isFinite(la) || !Number.isFinite(lo)) return;

    onAdd({
      label: label.trim(),
      lat: la,
      lon: lo,
    });

    setLabel("");
    setLat("");
    setLon("");
    setShow(false);
  }

  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", marginBottom: 6 }}>
        Starting location:&nbsp;
        <select value={selected?.id} onChange={(e) => onSelect(e.target.value)}>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
        &nbsp;
        <button onClick={() => setShow((v) => !v)} style={{ marginLeft: 8 }}>
          {show ? "Close" : "+ Add location"}
        </button>
      </label>

      {selected && selectedId && selectedId !== "ave-maria" ? (
        <button onClick={() => onRemove(selectedId)} style={{ opacity: 0.8 }}>
          Remove selected location
        </button>
      ) : null}

      {show ? (
        <form onSubmit={submit} style={{ marginTop: 10, border: "1px solid #eee", borderRadius: 10, padding: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <label>
              Name&nbsp;
              <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Tampa Hotel" />
            </label>
            <label>
              Lat&nbsp;
              <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="27.9506" />
            </label>
            <label>
              Lon&nbsp;
              <input value={lon} onChange={(e) => setLon(e.target.value)} placeholder="-82.4572" />
            </label>
            <button type="submit">Save</button>
          </div>
          <div style={{ marginTop: 8, opacity: 0.7, fontSize: 13 }}>
            Tip: You can grab lat/lon from Google Maps (right-click → “What’s here?”).
          </div>
        </form>
      ) : null}
    </div>
  );
}