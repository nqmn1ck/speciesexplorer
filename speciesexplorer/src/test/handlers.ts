import { http, HttpResponse } from "msw";
import { charities, redFox } from "./fixtures";

export const INATURALIST_URL = "https://api.inaturalist.org/v1/taxa";
export const EVERYORG_URL = "https://partners.every.org/v0.2/search/:term";

export const handlers = [
  http.get(INATURALIST_URL, () =>
    HttpResponse.json({ total_results: 1, results: [redFox] })
  ),
  http.get(EVERYORG_URL, () => HttpResponse.json({ nonprofits: charities })),
];
