export const CONFIG = {
  // Spring Training in MLB Stats API uses gameType=S
  // We'll make endDate configurable; for 2026 you can set to 2026-03-24 (day before Opening Day).
  seasonYear: 2026,
  startDate: "2026-02-24",
  endDate: "2026-03-24",

  // Drive-time estimation model (edit to taste)
  avgMph: 55,
  fixedMinutesBuffer: 10,

  // Weather (Open-Meteo): show at first pitch; forecasts are limited to a window (often ~14 days)
  openMeteoBase: "https://api.open-meteo.com/v1/forecast",

  // MLB Stats API schedule endpoint (Spring Training = gameType=S)
  mlbScheduleBase: "https://statsapi.mlb.com/api/v1/schedule",
};