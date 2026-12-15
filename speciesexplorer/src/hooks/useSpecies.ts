import { useEffect, useMemo, useState } from "react";
import type { Occurrence, SpeciesFilters } from "../types/species";
import { fetchOccurrences } from "../services/gbifService";
import { groupBySpecies } from "../utils/groupBySpecies";
import { useDebouncedValue } from "./useDebouncedValue";


export function useSpecies(filters: SpeciesFilters) {
  const search = useDebouncedValue(filters.search, 300);
  const { country, stateProvince } = filters;
  const statusKey = filters.statuses.join(",");

  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchOccurrences(
      { search, country, stateProvince, statuses: (statusKey ? statusKey.split(",") : []) as SpeciesFilters["statuses"] },
      controller.signal
    )
      .then((data) => { setOccurrences(data); setLoading(false); })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return; // superseded by a newer request
        setError(e instanceof Error ? e.message : "Something went wrong while loading species.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [search, country, stateProvince, statusKey, reloadToken]);

  const species = useMemo(() => groupBySpecies(occurrences), [occurrences]);
  const retry = () => setReloadToken((n) => n + 1);

  return { species, occurrences, loading, error, retry };
}
