import { render, screen } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { charities } from "../../test/fixtures";
import { EVERYORG_URL } from "../../test/handlers";
import { server } from "../../test/server.ts";
import CharityList from "./CharityList";

describe("CharityList", () => {
  it("shows a loading message until the request resolves", async () => {
    server.use(
      http.get(EVERYORG_URL, async () => {
        await delay(50);
        return HttpResponse.json({ nonprofits: charities });
      })
    );

    render(<CharityList searchTerm="fox" />);

    expect(screen.getByText("Loading charities...")).toBeInTheDocument();
    expect(await screen.findByText(charities[0].name)).toBeInTheDocument();
    expect(screen.queryByText("Loading charities...")).not.toBeInTheDocument();
  });

  it("renders name, description and website link for each charity", async () => {
    render(<CharityList searchTerm="fox" />);

    for (const charity of charities) {
      expect(
        await screen.findByRole("heading", { level: 2, name: charity.name })
      ).toBeInTheDocument();
      expect(screen.getByText(charity.description)).toBeInTheDocument();

      const link = screen.getByRole("link", {
        name: `Visit Website: ${charity.websiteUrl}`,
      });
      expect(link).toHaveAttribute("href", charity.websiteUrl);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("sends the search term, api key and filters to Every.org", async () => {
    let requestUrl: URL | undefined;
    server.use(
      http.get(EVERYORG_URL, ({ request }) => {
        requestUrl = new URL(request.url);
        return HttpResponse.json({ nonprofits: [] });
      })
    );

    render(<CharityList searchTerm="red fox" />);
    await screen.findByText("No charities found.");

    expect(decodeURIComponent(requestUrl!.pathname)).toBe("/v0.2/search/red fox");
    expect(requestUrl!.searchParams.get("apiKey")).toBe("test-key");
    expect(requestUrl!.searchParams.get("take")).toBe("2");
    expect(requestUrl!.searchParams.get("causes")).toBe(
      "conservation,environment,animals"
    );
  });

  it("shows an empty state when no charities match", async () => {
    server.use(
      http.get(EVERYORG_URL, () => HttpResponse.json({ nonprofits: [] }))
    );

    render(<CharityList searchTerm="nothing" />);

    expect(await screen.findByText("No charities found.")).toBeInTheDocument();
  });

  it("shows an error message when the API responds with a failure status", async () => {
    server.use(
      http.get(EVERYORG_URL, () => new HttpResponse(null, { status: 500 }))
    );

    render(<CharityList searchTerm="fox" />);

    expect(await screen.findByText("Failed to fetch charities.")).toBeInTheDocument();
    expect(screen.queryByText("Loading charities...")).not.toBeInTheDocument();
  });

  it("shows an error message on a network failure", async () => {
    server.use(http.get(EVERYORG_URL, () => HttpResponse.error()));

    render(<CharityList searchTerm="fox" />);

    expect(await screen.findByText(/fetch/i)).toBeInTheDocument();
  });

  it("falls back to placeholder text when a charity has no website", async () => {
    const { websiteUrl: _omit, ...noWebsite } = charities[0];
    server.use(
      http.get(EVERYORG_URL, () => HttpResponse.json({ nonprofits: [noWebsite] }))
    );

    render(<CharityList searchTerm="fox" />);

    expect(
      await screen.findByText(/Website Link Unavailable via Every\.org Charity API/)
    ).toBeInTheDocument();
  });

  it("refetches when the search term changes", async () => {
    server.use(
      http.get(EVERYORG_URL, ({ params }) =>
        HttpResponse.json({
          nonprofits: [{ ...charities[0], name: `Charity for ${params.term}` }],
        })
      )
    );

    const { rerender } = render(<CharityList searchTerm="fox" />);
    expect(await screen.findByText("Charity for fox")).toBeInTheDocument();

    rerender(<CharityList searchTerm="owl" />);

    expect(screen.getByText("Loading charities...")).toBeInTheDocument();
    expect(await screen.findByText("Charity for owl")).toBeInTheDocument();
    expect(screen.queryByText("Charity for fox")).not.toBeInTheDocument();
  });


});
