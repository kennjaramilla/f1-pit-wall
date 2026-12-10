import { describe, expect, it } from "vitest";
import { makeBundle } from "@/test/fixtures";
import { rankPitStops, teamBests } from "./pitStops";
import type { Pit } from "./types";

const bundle = makeBundle();
const drivers = new Map(bundle.drivers.map((d) => [d.number, d]));
const pits: Pit[] = [
  { driver: 1, lap: 20, t: 2_000_000, laneDuration: 21, stopDuration: 2.6 },
  { driver: 2, lap: 12, t: 1_200_000, laneDuration: 22, stopDuration: 2.1 },
  { driver: 3, lap: 15, t: 1_500_000, laneDuration: 25, stopDuration: null },
  { driver: 3, lap: 30, t: 3_000_000, laneDuration: 20.5, stopDuration: 2.3 },
];

describe("rankPitStops", () => {
  it("orders by stationary time and ranks only timed stops", () => {
    const rows = rankPitStops(pits, drivers);
    expect(rows.map((r) => [r.driver.acronym, r.lap, r.rank])).toEqual([
      ["BBB", 12, 1],
      ["CCC", 30, 2],
      ["AAA", 20, 3],
      ["CCC", 15, null],
    ]);
  });

  it("only includes stops made by the replay time", () => {
    const rows = rankPitStops(pits, drivers, 1_600_000);
    expect(rows.map((r) => r.lap)).toEqual([12, 15]);
    expect(rows[0].rank).toBe(1);
  });

  it("breaks ties by who stopped first and skips unknown drivers", () => {
    const tied: Pit[] = [
      { driver: 1, lap: 9, t: 900, laneDuration: null, stopDuration: 2.2 },
      { driver: 2, lap: 5, t: 500, laneDuration: null, stopDuration: 2.2 },
      { driver: 99, lap: 1, t: 100, laneDuration: null, stopDuration: 1.5 },
    ];
    expect(rankPitStops(tied, drivers).map((r) => r.driver.number)).toEqual([2, 1]);
  });
});

describe("teamBests", () => {
  it("keeps each team's quickest timed stop", () => {
    expect(teamBests(rankPitStops(pits, drivers))).toEqual([
      { team: "Red", colour: "ff0000", stopSec: 2.1 },
      { team: "Blue", colour: "0000ff", stopSec: 2.3 },
    ]);
  });
});
