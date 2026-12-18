import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { charities } from "../../test/fixtures";
import { EVERYORG_URL } from "../../test/handlers";
import { server } from "../../test/server";
import SpeciesProfile from "./SpeciesRenderer";

// No vi.mock here: SpeciesProfile and the real CharityList run together.
describe("SpeciesProfile + CharityList", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("loads the species and both related-charity lists", async () => {
    render(<SpeciesProfile scientificName="Vulpes vulpes" />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Red Fox" })
    ).toBeInTheDocument();

    // Both lists hit the same default handler, so each charity appears twice.
    expect(await screen.findAllByText(charities[0].name)).toHaveLength(2);
    expect(screen.getAllByText(charities[1].name)).toHaveLength(2);
  });

  it("still shows the species when the charity API fails", async () => {
    server.use(
      http.get(EVERYORG_URL, () => new HttpResponse(null, { status: 503 }))
    );

    render(<SpeciesProfile scientificName="Vulpes vulpes" />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Red Fox" })
    ).toBeInTheDocument();
    expect(await screen.findAllByText("Failed to fetch charities.")).toHaveLength(2);
  });
});
