import { render, screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redFox } from "../../test/fixtures";
import { INATURALIST_URL } from "../../test/handlers";
import { server } from "../../test/server.ts";
import SpeciesProfile from "./SpeciesRenderer";

// Isolate this component from CharityList; it has its own test file.
vi.mock("./CharityList", () => ({
  default: ({ searchTerm }: { searchTerm: string }) => (
    <div data-testid="charity-list">{searchTerm}</div>
  ),
}));

function respondWith(results: unknown[]) {
  server.use(
    http.get(INATURALIST_URL, () =>
      HttpResponse.json({ total_results: results.length, results })
    )
  );
}

// "Animal Type:" label -> the <p> that contains label + value
const row = (label: string) => screen.getByText(label).parentElement!;

describe("SpeciesProfile", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  describe("requests", () => {
    it("does not fetch or render anything for a blank name", () => {
      let calls = 0;
      server.use(
        http.get(INATURALIST_URL, () => {
          calls++;
          return HttpResponse.json({ total_results: 0, results: [] });
        })
      );

      render(<SpeciesProfile scientificName="   " />);

      expect(calls).toBe(0);
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
      expect(screen.queryByTestId("charity-list")).not.toBeInTheDocument();
    });

    it("queries iNaturalist by name, restricted to species rank", async () => {
      let requestUrl: URL | undefined;
      server.use(
        http.get(INATURALIST_URL, ({ request }) => {
          requestUrl = new URL(request.url);
          return HttpResponse.json({ total_results: 1, results: [redFox] });
        })
      );

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);
      await screen.findByRole("heading", { level: 1 });

      expect(requestUrl!.searchParams.get("q")).toBe("Vulpes vulpes");
      expect(requestUrl!.searchParams.get("rank")).toBe("species");
    });

    it("shows a loading message while fetching", async () => {
      server.use(
        http.get(INATURALIST_URL, async () => {
          await delay(50);
          return HttpResponse.json({ total_results: 1, results: [redFox] });
        })
      );

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(screen.getByText("Loading...")).toBeInTheDocument();
      await screen.findByRole("heading", { level: 1, name: "Red Fox" });
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    it("refetches and replaces the species when the prop changes", async () => {
      server.use(
        http.get(INATURALIST_URL, ({ request }) => {
          const q = new URL(request.url).searchParams.get("q");
          const name = q === "Vulpes vulpes" ? "Red Fox" : "Barn Owl";
          return HttpResponse.json({
            total_results: 1,
            results: [{ ...redFox, name: q, preferred_common_name: name }],
          });
        })
      );

      const { rerender } = render(<SpeciesProfile scientificName="Vulpes vulpes" />);
      expect(
        await screen.findByRole("heading", { level: 1, name: "Red Fox" })
      ).toBeInTheDocument();

      rerender(<SpeciesProfile scientificName="Tyto alba" />);

      expect(
        await screen.findByRole("heading", { level: 1, name: "Barn Owl" })
      ).toBeInTheDocument();
      expect(screen.queryByText("Red Fox")).not.toBeInTheDocument();
    });
  });

  describe("species details", () => {
    it("renders names, type, status, observation count and wiki link", async () => {
      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(
        await screen.findByRole("heading", { level: 1, name: "Red Fox" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 2, name: "Vulpes vulpes" })
      ).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 2, name: "About" })).toBeInTheDocument();

      expect(row("Animal Type:")).toHaveTextContent("Animal Type: Mammalia");
      expect(row("Conservation Status:")).toHaveTextContent(
        "Conservation Status: least concern"
      );
      expect(row("Observations:")).toHaveTextContent("Observations: 123456");

      expect(screen.getByRole("link", { name: "Click Here For More Info!" })).toHaveAttribute(
        "href",
        redFox.wikipedia_url
      );
    });

    it("renders the species photo and its attribution", async () => {
      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      const img = await screen.findByRole("img");
      expect(img).toHaveAttribute("src", redFox.default_photo.medium_url);
      expect(screen.getByText(redFox.default_photo.attribution)).toBeInTheDocument();
    });

    it("uses the first result when several match", async () => {
      respondWith([redFox, { ...redFox, preferred_common_name: "Arctic Fox" }]);

      render(<SpeciesProfile scientificName="fox" />);

      expect(
        await screen.findByRole("heading", { level: 1, name: "Red Fox" })
      ).toBeInTheDocument();
      expect(screen.queryByText("Arctic Fox")).not.toBeInTheDocument();
    });

    it("falls back to a placeholder image when there is no photo", async () => {
      respondWith([{ ...redFox, default_photo: undefined }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      const img = await screen.findByRole("img");
      expect(img.getAttribute("src")).toMatch(/No_Image_Available/);
    });

    it("falls back when the common name is missing", async () => {
      respondWith([{ ...redFox, preferred_common_name: null }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(
        await screen.findByRole("heading", { level: 1, name: "Common name unavailable" })
      ).toBeInTheDocument();
    });

    it("falls back when the scientific name is missing", async () => {
      respondWith([{ ...redFox, name: null }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(
        await screen.findByRole("heading", { level: 2, name: "Scientific name unavailable" })
      ).toBeInTheDocument();
    });

    it.each([
      ["conservation_status is absent", undefined],
      ["status_name is null", { ...redFox.conservation_status, status_name: null }],
    ])("shows 'unknown' conservation status when %s", async (_label, status) => {
      respondWith([{ ...redFox, conservation_status: status }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      await screen.findByRole("heading", { level: 1 });
      expect(row("Conservation Status:")).toHaveTextContent(
        "Conservation Status: unknown"
      );
    });
  });

  describe("errors", () => {
    it("shows a message when no species match", async () => {
      respondWith([]);

      render(<SpeciesProfile scientificName="Nonexistus animalus" />);

      expect(
        await screen.findByText("No species found matching that name.")
      ).toBeInTheDocument();
      expect(screen.queryByTestId("charity-list")).not.toBeInTheDocument();
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    it("shows a message when the API responds with a failure status", async () => {
      server.use(
        http.get(INATURALIST_URL, () => new HttpResponse(null, { status: 500 }))
      );

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(
        await screen.findByText("Failed to fetch species or Species unavailable.")
      ).toBeInTheDocument();
      expect(screen.queryByTestId("charity-list")).not.toBeInTheDocument();
    });
  });

  describe("related charities", () => {
    it("renders nothing charity-related until a species has loaded", () => {
      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(screen.queryByText(/Related Charities/)).not.toBeInTheDocument();
      expect(screen.queryByTestId("charity-list")).not.toBeInTheDocument();
    });

    it("renders one list by common name and one by scientific name", async () => {
      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      expect(
        await screen.findByRole("heading", { name: /Related Charities \(By Common Name\)/ })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: /Related Charities \(By Scientific Type\)/ })
      ).toBeInTheDocument();

      const [byCommon, byScientific] = screen.getAllByTestId("charity-list");
      expect(within(byCommon).getByText("Red Fox")).toBeInTheDocument();
      expect(within(byScientific).getByText("Vulpes vulpes")).toBeInTheDocument();
    });

    it("falls back to the scientific name when there is no common name", async () => {
      respondWith([{ ...redFox, preferred_common_name: null }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      const lists = await screen.findAllByTestId("charity-list");
      expect(lists[0]).toHaveTextContent("Vulpes vulpes");
      expect(lists[1]).toHaveTextContent("Vulpes vulpes");
    });

    it("falls back to the common name when there is no scientific name", async () => {
      respondWith([{ ...redFox, name: null }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      const lists = await screen.findAllByTestId("charity-list");
      expect(lists[0]).toHaveTextContent("Red Fox");
      expect(lists[1]).toHaveTextContent("Red Fox");
    });

    it("falls back to 'Endangered Animals' when neither name exists", async () => {
      respondWith([{ ...redFox, name: null, preferred_common_name: null }]);

      render(<SpeciesProfile scientificName="Vulpes vulpes" />);

      const lists = await screen.findAllByTestId("charity-list");
      expect(lists[0]).toHaveTextContent("Endangered Animals");
      expect(lists[1]).toHaveTextContent("Endangered Animals");
    });
  });
});
