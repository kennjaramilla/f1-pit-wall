"use client";

import { useState } from "react";
import { hex } from "@/lib/format";
import { teamBests } from "@/lib/pitStops";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectPitStops } from "@/store/pitStopSelectors";
import { driverToggled, seeked } from "@/store/replaySlice";
import { selectSelected } from "@/store/selectors";
import { Panel } from "./ui";

/** Lead-in before the pit entry when jumping to a stop. */
const LEAD_IN_MS = 3000;

/** Pit stops ranked by stationary time, revealed as the replay reaches them. Clicking a stop follows the driver into the pits. */
export function PitStopBoard({ className = "" }: { className?: string }) {
  const [wholeRace, setWholeRace] = useState(false);
  const rows = useAppSelector((s) => selectPitStops(s, wholeRace));
  const selected = useAppSelector(selectSelected);
  const dispatch = useAppDispatch();
  const slowest = Math.max(0, ...rows.map((r) => r.stopSec ?? 0));
  const quickestCrew = teamBests(rows)[0];

  const watch = (driver: number, t: number) => {
    if (!selected.has(driver)) dispatch(driverToggled(driver));
    dispatch(seeked(t - LEAD_IN_MS));
  };

  return (
    <Panel
      title="Pit stops"
      id="pit-stops"
      className={className}
      actions={
        <button
          type="button"
          aria-pressed={wholeRace}
          onClick={() => setWholeRace((w) => !w)}
          data-cy="pit-stops-whole-race"
          className="rounded-md border border-border px-2 py-0.5 text-xs text-muted hover:text-text aria-pressed:border-border-strong aria-pressed:text-text"
        >
          Whole race
        </button>
      }
    >
      {rows.length === 0 ? (
        <p className="px-4 py-3 text-sm text-muted">No pit stops yet.</p>
      ) : (
        <>
          <ol
            className="max-h-64 divide-y divide-border overflow-y-auto"
            aria-label="Pit stops, quickest stationary time first"
            tabIndex={0}
            data-cy="pit-stops"
          >
            {rows.map((r) => (
              <li key={`${r.driver.number}-${r.lap}`}>
                <button
                  type="button"
                  onClick={() => watch(r.driver.number, r.t)}
                  title={`Watch ${r.driver.fullName}'s lap ${r.lap} stop${r.laneSec != null ? ` (${r.laneSec.toFixed(1)} s in the pit lane)` : ""}`}
                  data-cy="pit-stop-row"
                  className={`grid w-full grid-cols-[1.5rem_2.75rem_2.25rem_1fr_3rem] items-center gap-2 px-4 py-1.5 text-left text-xs hover:bg-panel-2 ${
                    selected.has(r.driver.number) ? "bg-panel-3" : ""
                  }`}
                >
                  <span className="tabular font-bold text-muted">{r.rank ?? "–"}</span>
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span aria-hidden className="h-3 w-1 rounded-sm" style={{ background: hex(r.driver.colour) }} />
                    {r.driver.acronym}
                  </span>
                  <span className="tabular font-mono text-muted">L{r.lap}</span>
                  <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-panel-3">
                    {r.stopSec != null && (
                      <span
                        className="block h-full rounded-full"
                        style={{ width: `${(r.stopSec / slowest) * 100}%`, background: hex(r.driver.colour) }}
                      />
                    )}
                  </span>
                  <span className="tabular text-right font-mono">
                    {r.stopSec != null ? `${r.stopSec.toFixed(1)} s` : "untimed"}
                    {r.rank === 1 && <span className="sr-only"> (quickest)</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {quickestCrew && (
            <p className="border-t border-border px-4 py-2 text-xs text-muted" data-cy="quickest-crew">
              Quickest crew: <span className="font-semibold text-text">{quickestCrew.team}</span> ({quickestCrew.stopSec.toFixed(1)} s)
            </p>
          )}
        </>
      )}
    </Panel>
  );
}
