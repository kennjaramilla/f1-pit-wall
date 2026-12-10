import type { Driver, Pit } from "./types";

export interface PitStopRow {
  driver: Driver;
  lap: number;
  /** Pit lane entry, ms from lights out. */
  t: number;
  /** Stationary time in seconds, or null when OpenF1 didn't time it. */
  stopSec: number | null;
  laneSec: number | null;
  /** 1 = quickest stationary time in the list; null for untimed stops. */
  rank: number | null;
}

/** Stops made by time t (all stops when t is null), quickest stationary time first; untimed stops last. */
export function rankPitStops(pits: Pit[], drivers: Map<number, Driver>, t: number | null = null): PitStopRow[] {
  const rows = pits
    .filter((p) => (t == null || p.t <= t) && drivers.has(p.driver))
    .map((p) => ({
      driver: drivers.get(p.driver)!,
      lap: p.lap,
      t: p.t,
      stopSec: p.stopDuration,
      laneSec: p.laneDuration,
      rank: null as number | null,
    }))
    .sort((a, b) => (a.stopSec ?? Infinity) - (b.stopSec ?? Infinity) || a.t - b.t);
  let rank = 0;
  for (const r of rows) if (r.stopSec != null) r.rank = ++rank;
  return rows;
}

/** Each team's quickest stationary time, quickest team first. */
export function teamBests(rows: PitStopRow[]): { team: string; colour: string; stopSec: number }[] {
  const best = new Map<string, { team: string; colour: string; stopSec: number }>();
  for (const r of rows) {
    if (r.stopSec == null) continue;
    const cur = best.get(r.driver.team);
    if (!cur || r.stopSec < cur.stopSec) best.set(r.driver.team, { team: r.driver.team, colour: r.driver.colour, stopSec: r.stopSec });
  }
  return [...best.values()].sort((a, b) => a.stopSec - b.stopSec);
}
