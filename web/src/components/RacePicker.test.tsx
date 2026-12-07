import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithStore } from "@/test/render";
import { RacePicker } from "./RacePicker";

afterEach(() => vi.unstubAllGlobals());

const race = {
  sessionKey: 9839,
  year: 2025,
  name: "Abu Dhabi Grand Prix",
  country: "UAE",
  circuit: "Yas Marina Circuit",
  raceStartUtc: "2025-12-07T13:03:27Z",
  totalLaps: 58,
  winner: { number: 1, acronym: "VER", fullName: "Max Verstappen", team: "Red Bull Racing", colour: "4781D7" },
  podium: [
    { position: 1, number: 1, acronym: "VER", fullName: "Max Verstappen", team: "Red Bull Racing", colour: "4781D7", grid: 1 },
    { position: 2, number: 81, acronym: "PIA", fullName: "Oscar Piastri", team: "McLaren", colour: "F47600", grid: 3 },
    { position: 3, number: 4, acronym: "NOR", fullName: "Lando Norris", team: "McLaren", colour: "F47600", grid: 2 },
  ],
  outline: [
    [0, 0],
    [10, 0],
    [10, 10],
  ],
};

describe("RacePicker", () => {
  it("shows skeletons, then a card per race linking to its replay", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([race])));
    renderWithStore(<RacePicker />);
    expect(screen.getByLabelText("Loading races")).toBeInTheDocument();
    const link = await screen.findByRole("link", { name: /Abu Dhabi Grand Prix/ });
    expect(link).toHaveAttribute("href", "/race/9839");
    expect(screen.getByText("Max Verstappen")).toBeInTheDocument();
  });

  it("lists the podium in order with places gained or lost from the grid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([race])));
    renderWithStore(<RacePicker />);
    const podium = await screen.findByRole("list", { name: "Podium" });
    const rows = within(podium).getAllByRole("listitem");
    expect(rows.map((r) => r.textContent)).toEqual([
      "P1Max VerstappenRed Bull Racing",
      "P2Oscar PiastriMcLaren▲1",
      "P3Lando NorrisMcLaren▼1",
    ]);
    expect(within(rows[1]).getByTitle("Started P3, 1 place gained")).toBeInTheDocument();
    expect(within(rows[2]).getByTitle("Started P2, 1 place lost")).toBeInTheDocument();
  });

  it("falls back to the winner when there is no podium", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([{ ...race, podium: [] }])));
    renderWithStore(<RacePicker />);
    expect(await screen.findByText("Winner")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Podium" })).not.toBeInTheDocument();
  });

  it("shows a retryable error when loading fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("boom", { status: 500 })));
    renderWithStore(<RacePicker />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load races");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("shows an empty state when nothing is cached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([])));
    renderWithStore(<RacePicker />);
    expect(await screen.findByText(/No races cached yet/)).toBeInTheDocument();
  });
});
