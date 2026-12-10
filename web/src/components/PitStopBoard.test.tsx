import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { makeBundle } from "@/test/fixtures";
import { renderWithStore } from "@/test/render";
import { f1Api } from "@/store/f1Api";
import { raceOpened } from "@/store/replaySlice";
import { makeStore } from "@/store/store";
import { PitStopBoard } from "./PitStopBoard";

async function storeWithRace() {
  const store = makeStore();
  await store.dispatch(f1Api.util.upsertQueryData("race", 1, makeBundle()));
  store.dispatch(raceOpened({ raceKey: 1, min: -10_000, max: 300_000 }));
  return store;
}

describe("PitStopBoard", () => {
  it("keeps stops hidden until the replay reaches them, unless the whole race is shown", async () => {
    renderWithStore(<PitStopBoard />, await storeWithRace());
    expect(screen.getByText("No pit stops yet.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Whole race" }));
    expect(screen.getByRole("button", { name: "Whole race" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("list", { name: /Pit stops/ })).toHaveTextContent("BBB");
    expect(screen.getByText("2.4 s")).toBeInTheDocument();
    expect(screen.getByText(/Quickest crew/)).toHaveTextContent("Quickest crew: Red (2.4 s)");
  });

  it("jumps to just before the stop and follows the driver", async () => {
    const { store } = renderWithStore(<PitStopBoard />, await storeWithRace());
    await userEvent.click(screen.getByRole("button", { name: "Whole race" }));
    await userEvent.click(screen.getByTitle(/Watch Driver BBB's lap 2 stop/));
    expect(store.getState().replay.t).toBe(187_000);
    expect(store.getState().replay.selected).toEqual([2]);
    await userEvent.click(screen.getByTitle(/Watch Driver BBB's lap 2 stop/));
    expect(store.getState().replay.selected).toEqual([2]);
  });
});
