export default function GameCard({ option, startLabel, rank }) {
  const { game, minutes, stadium, weather } = option;

  const when = new Date(game.gameDate).toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  const directionsUrl =
    stadium?.lat && stadium?.lon
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
          `${stadium.lat},${stadium.lon}`
        )}`
      : null;

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 14, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>
            {rank ? `#${rank} ` : ""}
            {game.away} @ {game.home}
          </div>
          <div style={{ opacity: 0.8 }}>
            {when} • {stadium?.name ?? game.venueName}
          </div>
          <div style={{ marginTop: 6 }}>
            <strong>{minutes} min</strong> (est.) from {startLabel}
          </div>

          {weather ? (
            <div style={{ marginTop: 6, opacity: 0.9 }}>
              Weather near first pitch: {weather.temperatureF}°F
              {weather.precipProbability != null ? ` • ${weather.precipProbability}% precip` : ""}
            </div>
          ) : (
            <div style={{ marginTop: 6, opacity: 0.6 }}>Weather: forecast not available yet</div>
          )}
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
          {stadium?.ticketsUrl ? (
            <a href={stadium.ticketsUrl} target="_blank" rel="noreferrer">
              Tickets
            </a>
          ) : null}
          {directionsUrl ? (
            <a href={directionsUrl} target="_blank" rel="noreferrer">
              Directions
            </a>
          ) : null}
          {stadium?.promotionsUrl ? (
            <a href={stadium.promotionsUrl} target="_blank" rel="noreferrer">
              Promotions
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}