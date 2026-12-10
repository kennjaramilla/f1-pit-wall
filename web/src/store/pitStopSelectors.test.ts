import { describe, expect, it } from "vitest";
import { makeBundle } from "@/test/fixtures";
import { f1Api } from "./f1Api";
import { selectPitStops } from "./pitStopSelectors";
import { raceOpened, seeked } from "./replaySlice";
import { makeStore } from "./store";

async function storeWithRace() {
  const store = makeStore();
  await store.dispatch(f1Api.util.upsertQueryData("race", 1, makeBundle()));
  store.dispatch(raceOpened({ raceKey: 1, min: -10_000, max: 300_000 }));
  return store;
}

describe("selectPitStops", () => {
  it("hides stops the replay hasn't reached yet", async () => {
    const store = await storeWithRace();
    expect(selectPitStops(store.getState(), false)).toEqual([]);
    store.dispatch(seeked(200_000));
    expect(selectPitStops(store.getState(), false).map((r) => [r.driver.acronym, r.stopSec])).toEqual([["BBB", 2.4]]);
  });

  it("shows every stop for the whole race and memoises the result", async () => {
    const store = await storeWithRace();
    const all = selectPitStops(store.getState(), true);
    expect(all).toHaveLength(1);
    store.dispatch(seeked(5_000));
    expect(selectPitStops(store.getState(), true)).toBe(all);
  });

  it("is empty before a race opens", () => {
    expect(selectPitStops(makeStore().getState(), true)).toEqual([]);
  });
});
