import { CONFIG } from "../config";

/**
 * Open-Meteo: hourly temperature and precipitation probability :contentReference[oaicite:7]{index=7}
 * We'll fetch hourly arrays and pick the closest hour to first pitch.
 */
export async function fetchWeatherAtTime({ lat, lon, isoTime, timezone = "America/New_York" }) {
  const url = new URL(CONFIG.openMeteoBase);
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("hourly", "temperature_2m,precipitation_probability,precipitation");
  url.searchParams.set("timezone", timezone);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Weather error: ${res.status}`);
  const data = await res.json();

  const t = new Date(isoTime);
  const times = data.hourly?.time ?? [];
  const temps = data.hourly?.temperature_2m ?? [];
  const pop = data.hourly?.precipitation_probability ?? [];

  if (!times.length) return null;

  // find nearest hour index
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < times.length; i++) {
    const dt = new Date(times[i]);
    const diff = Math.abs(dt.getTime() - t.getTime());
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }

  return {
    time: times[bestIdx],
    temperatureF: cToF(temps[bestIdx]),
    precipProbability: pop[bestIdx] ?? null,
  };
}

function cToF(c) {
  if (c === null || c === undefined) return null;
  return Math.round((c * 9) / 5 + 32);
}