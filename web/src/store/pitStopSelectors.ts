import { createSelector } from "@reduxjs/toolkit";
import { rankPitStops } from "@/lib/pitStops";
import { selectRaceModel, selectRaceTime } from "./selectors";
import type { RootState } from "./store";

/** Pit stops ranked by stationary time: only those made so far unless wholeRace is set, so the board never spoils the replay. */
export const selectPitStops = createSelector(
  [selectRaceModel, (s: RootState, wholeRace: boolean) => (wholeRace ? null : selectRaceTime(s))],
  (model, t) => (model ? rankPitStops(model.bundle.pits, model.drivers, t) : []),
);
