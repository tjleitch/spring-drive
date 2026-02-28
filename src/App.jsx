import { useEffect, useMemo, useState } from "react";
import { CONFIG } from "./config";
import { DEFAULT_LOCATIONS } from "./data/locations";
import { STADIUMS } from "./data/stadiums";
import { fetchSpringTrainingGames } from "./lib/mlb";
import { haversineMiles, estimateDriveMinutes } from "./lib/geo";
import { fetchWeatherAtTime } from "./lib/weather";

import GameCard from "./components/GameCard";
import LocationManager from "./components/LocationManager";
import Filters from "./components/Filters";

// --- Stadium matching ---
function matchStadiumByVenueName(venueName) {
  if (!venueName) return null;
  const v = venueName.trim().toLowerCase();

  for (const s of STADIUMS) {
    for (const a of s.venueAliases ?? []) {
      const al = a.toLowerCase();
      if (v === al) return s;
      if (v.includes(al)) return s;
    }
  }
  return null;
}

// --- localStorage helpers for locations ---
const LS_KEY = "springdrive.locations.v1";

function loadLocations() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return DEFAULT_LOCATIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LOCATIONS;
    // basic validation
    const cleaned = parsed.filter(
      (x) =>
        x &&
        typeof x.id === "string" &&
        typeof x.label === "string" &&
        Number.isFinite(x.lat) &&
        Number.isFinite(x.lon)
    );
    return cleaned.length ? cleaned : DEFAULT_LOCATIONS;
  } catch {
    return DEFAULT_LOCATIONS;
  }
}

function saveLocations(locs) {
  localStorage.setItem(LS_KEY, JSON.stringify(locs));
}

export default function App() {
  const [locations, setLocations] = useState(() => loadLocations());
  const [startId, setStartId] = useState(locations[0]?.id ?? DEFAULT_LOCATIONS[0].id);

  const start = useMemo(
    () => locations.find((l) => l.id === startId) ?? locations[0] ?? DEFAULT_LOCATIONS[0],
    [locations, startId]
  );

  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState("");
  const [maxMinutes, setMaxMinutes] = useState(180);

  // this will contain all games for the day that we can match to a stadium (sorted by minutes)
  const [rankedAll, setRankedAll] = useState([]);
  const [top3, setTop3] = useState([]);

  // 1) Load schedule once
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchSpringTrainingGames({
          startDate: CONFIG.startDate,
          endDate: CONFIG.endDate,
        });
        setGames(data);
      } catch (e) {
        console.error(e);
        setGames([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 2) Dropdown dates from data (guaranteed match)
  const availableDates = useMemo(() => {
    const set = new Set(games.map((g) => g.date).filter(Boolean));
    return Array.from(set).sort();
  }, [games]);

  // 3) Initialize selectedDate to the first date >= local today (or first available)
  useEffect(() => {
    if (!availableDates.length) return;

    const now = new Date();
    const localYMD = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      .toISOString()
      .slice(0, 10);

    const next = availableDates.find((d) => d >= localYMD) ?? availableDates[0];
    setSelectedDate(next);
  }, [availableDates]);

  // 4) Compute ranked list for selectedDate, apply maxMinutes, fetch weather for top3 only
  useEffect(() => {
    (async () => {
      if (!selectedDate) {
        setRankedAll([]);
        setTop3([]);
        return;
      }

      const dayGames = games.filter((g) => g.date === selectedDate);

      // Rank everything (only those we can map to stadium coords)
      const ranked = dayGames
        .map((g) => {
          const stadium = matchStadiumByVenueName(g.venueName);
          if (!stadium) return null;

          const miles = haversineMiles(start, stadium);
          const minutes = estimateDriveMinutes(miles, CONFIG.avgMph, CONFIG.fixedMinutesBuffer);

          return { game: g, stadium, minutes, weather: null };
        })
        .filter(Boolean)
        .sort((a, b) => a.minutes - b.minutes);

      // Apply maxMinutes filter
      const filtered = ranked.filter((x) => x.minutes <= maxMinutes);

      setRankedAll(filtered);

      // Top 3 from filtered
      const top = filtered.slice(0, 3);

      // Fetch weather for top 3 (keeps it fast)
      const withWeather = await Promise.all(
        top.map(async (opt) => {
          try {
            const weather = await fetchWeatherAtTime({
              lat: opt.stadium.lat,
              lon: opt.stadium.lon,
              isoTime: opt.game.gameDate,
            });
            return { ...opt, weather };
          } catch {
            return { ...opt, weather: null };
          }
        })
      );

      setTop3(withWeather);
    })();
  }, [games, start, selectedDate, maxMinutes]);

  // --- Location manager actions ---
  function addLocation({ label, lat, lon }) {
    const id = `loc-${Date.now()}`;
    const next = [...locations, { id, label, lat, lon }];
    setLocations(next);
    saveLocations(next);
    setStartId(id);
  }

  function removeLocation(id) {
    const next = locations.filter((l) => l.id !== id);
    setLocations(next.length ? next : DEFAULT_LOCATIONS);
    saveLocations(next.length ? next : DEFAULT_LOCATIONS);

    if (startId === id) {
      setStartId((next[0]?.id ?? DEFAULT_LOCATIONS[0].id));
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 16, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto" }}>
      <h2>Florida Spring Training Planner</h2>

      <div style={{ marginBottom: 12, opacity: 0.7 }}>
        Loaded games: {games.length}
      </div>

      <LocationManager
        locations={locations}
        selectedId={startId}
        onSelect={setStartId}
        onAdd={addLocation}
        onRemove={removeLocation}
      />

      <label style={{ display: "block", marginBottom: 12 }}>
        Date:&nbsp;
        <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} disabled={!availableDates.length}>
          {availableDates.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <Filters maxMinutes={maxMinutes} setMaxMinutes={setMaxMinutes} />

      {loading ? (
        <div>Loading schedule…</div>
      ) : (
        <>
          <div style={{ marginTop: 6, marginBottom: 8, fontWeight: 800, fontSize: 16 }}>
            Top 3 options (shortest drive)
          </div>

          {top3.length === 0 ? (
            <div style={{ marginBottom: 18 }}>
              No matching games within {maxMinutes} minutes on {selectedDate}.
            </div>
          ) : (
            top3.map((opt, i) => (
              <GameCard key={opt.game.gamePk} option={opt} startLabel={start.label} rank={i + 1} />
            ))
          )}

          <div style={{ marginTop: 18, marginBottom: 8, fontWeight: 800, fontSize: 16 }}>
            All games on {selectedDate} (sorted by drive time)
          </div>

          {rankedAll.length === 0 ? (
            <div>No matching games within {maxMinutes} minutes.</div>
          ) : (
            rankedAll.map((opt) => (
              <GameCard key={`all-${opt.game.gamePk}`} option={opt} startLabel={start.label} />
            ))
          )}
        </>
      )}

      <div style={{ opacity: 0.7, fontSize: 13, marginTop: 14 }}>
        Drive times are estimates (straight-line distance + speed model). Weather uses Open-Meteo forecast data (best effort).
      </div>
    </div>
  );
}