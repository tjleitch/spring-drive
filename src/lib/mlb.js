import { CONFIG } from "../config";

/**
 * MLB Stats API schedule
 * Spring Training = gameType=S (example usage widely documented) :contentReference[oaicite:6]{index=6}
 */
export async function fetchSpringTrainingGames({ startDate, endDate }) {
  const url = new URL(CONFIG.mlbScheduleBase);
url.searchParams.set("sportId", "1");
url.searchParams.set("season", String(CONFIG.seasonYear)); // ✅ add this
url.searchParams.set("startDate", startDate);
url.searchParams.set("endDate", endDate);
url.searchParams.set("gameType", "S");
url.searchParams.set("hydrate", "team,venue");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`MLB schedule error: ${res.status}`);
  const data = await res.json();

  // Flatten into games
  const games = [];
  for (const d of data.dates ?? []) {
    for (const g of d.games ?? []) {
      const venue = g.venue ?? {};
      games.push({
        gamePk: g.gamePk,
        date: d.date, // YYYY-MM-DD
        gameDate: g.gameDate, // ISO
        status: g.status?.detailedState ?? "",
        home: g.teams?.home?.team?.name ?? "",
        away: g.teams?.away?.team?.name ?? "",
        venueId: venue.id ?? null,
        venueName: venue.name ?? "",
      });
    }
  }
  return games;
}