export default function BestOptionCard({ option, startLabel, rank }) {
  if (!option) return null;

  const { game, minutes, stadium, weather } = option;

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
     <div style={{ fontSize: 18, fontWeight: 700 }}>
  #{rank} best option today
</div>
      <div style={{ marginTop: 8 }}>
        <div style={{ fontSize: 16 }}>
          {game.away} @ {game.home}
        </div>
        <div style={{ opacity: 0.8 }}>
          {new Date(game.gameDate).toLocaleString()} • {stadium?.name ?? game.venueName}
        </div>
        <div style={{ marginTop: 8 }}>
          <strong>{minutes} min</strong> (est.) from {startLabel}
        </div>

        {weather ? (
          <div style={{ marginTop: 8, opacity: 0.9 }}>
            Weather near first pitch: {weather.temperatureF}°F
            {weather.precipProbability != null ? ` • ${weather.precipProbability}% precip` : ""}
          </div>
        ) : (
          <div style={{ marginTop: 8, opacity: 0.6 }}>Weather: forecast not available yet</div>
        )}

        {stadium?.promotionsUrl ? (
          <div style={{ marginTop: 10 }}>
            <a href={stadium.promotionsUrl} target="_blank" rel="noreferrer">
              Promotions / theme days
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}