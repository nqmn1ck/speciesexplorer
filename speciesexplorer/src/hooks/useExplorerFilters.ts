import { useCallback, useMemo, useState } from "react";
import type { ConservationStatus, SpeciesFilters } from "../iNaturalist/types/species";

const INITIAL: SpeciesFilters = { search: "", country: "", stateProvince: "", statuses: [] };

export function useExplorerFilters() {
  const [filters, setFilters] = useState<SpeciesFilters>(INITIAL);

  const setSearch = useCallback((search: string) => setFilters((f) => ({ ...f, search })), []);
  // Changing country invalidates the chosen state.
  const setCountry = useCallback((country: string) => setFilters((f) => ({ ...f, country, stateProvince: "" })), []);
  const setStateProvince = useCallback((stateProvince: string) => setFilters((f) => ({ ...f, stateProvince })), []);
  const setStatuses = useCallback((statuses: string[]) => setFilters((f) => ({ ...f, statuses: statuses as ConservationStatus[] })), []);
  const clear = useCallback(() => setFilters(INITIAL), []);

  const hasActiveFilters = useMemo(
    () => !!(filters.search || filters.country || filters.stateProvince || filters.statuses.length),
    [filters]
  );
  return { filters, setSearch, setCountry, setStateProvince, setStatuses, clear, hasActiveFilters };
}
