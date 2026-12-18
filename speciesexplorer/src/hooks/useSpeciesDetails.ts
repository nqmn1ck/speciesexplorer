import { useEffect, useState } from "react";
import type { Species, SpeciesDetailsData } from "../iNaturalist/types/species";
import { fetchSpeciesPhotos } from "../services/inaturalistService";


export function useSpeciesDetails(species: Species | null) {
  const [details, setDetails] = useState<SpeciesDetailsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!species) { setDetails(null); return; }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchSpeciesPhotos(species.scientificName, controller.signal)
      .then((photos) => { setDetails({ species, photos, charities: [] }); setLoading(false); })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Species details are unavailable right now.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [species?.id, reloadToken]); // eslint-disable-line react-hooks/exhaustive-deps

  return { details, loading, error, retry: () => setReloadToken((n) => n + 1) };
}
