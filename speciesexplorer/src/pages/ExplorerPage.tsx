import { useEffect, useMemo, useRef, useState } from "react";
import type {
  ConservationStatus,
} from "../iNaturalist/types/species";
import type { SpeciesOccurrence } from "../iNaturalist/types/species";
import { Button } from "@mui/material";
import {
  AppShell, TopBar, SidebarSection, Select, CheckboxGroup, AsyncView, SkeletonRows,
  SelectableList, SelectableListItem, StatusChip, SidePanel, MapStatusOverlay,
} from "../index";
import { STATUS_OPTIONS } from "../constants";
import { useExplorerFilters } from "../hooks/useExplorerFilters";
import { useSpecies } from "../hooks/useSpecies";
import SpeciesProfile from "../components/species-details/SpeciesRenderer";
import {
  getCountryOptions,
  getScientificNameOptions,
  getStateOptions,
} from "../gbif-data/services/apiGbifService"
import SpeciesExplorer from "../components/SpeciesExplorer";
import { useAuth } from "../auth/AuthContext";

function OccurrenceThumbnail({ scientificName }: { scientificName: string }) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const taxonName = scientificName.split(/\s+/).slice(0, 2).join(" ");
      fetch(
        `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(taxonName)}&rank=species`,
        { signal: controller.signal },
      )
        .then((response) => {
          if (!response.ok) {
            throw new Error(`iNaturalist request failed (${response.status}).`);
          }
          return response.json();
        })
        .then((data: {
          results?: {
            default_photo?: { medium_url?: string };
          }[];
        }) => setPhotoUrl(data.results?.[0]?.default_photo?.medium_url ?? null))
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          console.error("Unable to retrieve species photo:", error);
        });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [containerRef, scientificName]);

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100%" }}>
      {photoUrl && (
        <img
          src={photoUrl}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      )}
    </div>
  );
}

/**
 * Main interaction page. It owns three things:
 *  1. filters   (useExplorerFilters)
 *  2. data      (useSpecies: one result feeds both the list and the map)
 *  3. selection (selectedId: set by a list row OR a map marker, cleared by the panel's close button)
 * Specialised parts (map, details) are separate components; services/hooks are where the APIs plug in.
 */
export default function ExplorerPage() {
  const { user, logout } = useAuth();
  const { filters, setSearch, setCountry, setStateProvince, setStatuses, clear } = useExplorerFilters();
  const { species, loading: pageLoading, error: pageError, retry } = useSpecies(filters);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedOccurrenceId, setSelectedOccurrenceId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false); // mobile filters sheet

  const selectedSpecies = useMemo(() => species.find((s) => s.id === selectedId) ?? null, [species, selectedId]);

  // If filters remove the selected species, close the panel.
  useEffect(() => {
    if (!pageLoading && selectedId && !selectedSpecies) setSelectedId(null);
  }, [pageLoading, selectedId, selectedSpecies]);

  const [countryOptions, setCountryOptions] = useState<{ value: string, label: string }[]>([]);
  useEffect(() => {
    async function load() {
      const options = await getCountryOptions();
      setCountryOptions(options.map(({ name }) => ({ value: name, label: name })));
    }
    load();
  }, []);

  const [stateOptionsTuple, setStateOptions] = useState<[string[], string[]]>([[],[]]);
  useEffect(() => {
    if (!filters.country) {
      setStateOptions([[], []]);
      return;
    }
    async function load() {
      const result = await getStateOptions(filters.country);
      setStateOptions(result);
    }
    load();
  }, [filters.country]);
  const stateOptions = stateOptionsTuple[1].map((gid, index) => ({
    value: gid,
    label: stateOptionsTuple[0][index] ?? gid,
  }));

  const [speciesOptions, setSpeciesOptions] = useState<{ value: string, label: string }[]>([]);
  useEffect(() => {
    async function load() {
      const statuses: ConservationStatus[] = filters.statuses.length > 0
        ? filters.statuses
        : ["VU", "EN", "CR"];
      const optionGroups = await Promise.all(
        statuses.map((status) =>
          getScientificNameOptions(
            filters.country || undefined,
            filters.stateProvince || undefined,
            status,
          ),
        ),
      );
      const uniqueNames = new Set(optionGroups.flat().map(({ name }) => name));
      setSpeciesOptions(
        [...uniqueNames].map((name) => ({ value: name, label: name })),
      );
    }
    load();
  }, [filters.country, filters.stateProvince, filters.statuses]);

  const searchSpecies = useMemo(
    () => species.find((s) => s.scientificName === filters.search) ?? null,
    [species, filters.search],
  );
  const displayedOccurrences = useMemo(
    () =>
      filters.search
        ? selectedSpecies?.occurrences ?? []
        : species.flatMap((item) => item.occurrences),
    [filters.search, selectedSpecies, species],
  );

  useEffect(() => {
    setSelectedId(searchSpecies?.id ?? null);
    setSelectedOccurrenceId(null);
  }, [searchSpecies]);

  const selectOccurrence = (occurrenceId: string, speciesId: string) => {
    setSelectedOccurrenceId(occurrenceId);
    setSelectedId(speciesId);
    setFiltersOpen(false);
  };

  const selectMapOccurrence = (occurrence: SpeciesOccurrence) => {
    if (!occurrence.speciesId) return;
    setSelectedOccurrenceId(String(occurrence.id));
    setSelectedId(occurrence.speciesId);
    setFiltersOpen(false);
  };

  return (
    <AppShell
      sidebarOpen={filtersOpen}
      onSidebarOpenChange={setFiltersOpen}
      topBar={<TopBar appName="Species Explorer" navItems={[{ to: "/", label: "Explorer" }]} userName={user ?? undefined} onLogout={logout} />}
      sidebar={
        <>
          <SidebarSection>
            <Select label="Search species" value={filters.search} onChange={setSearch} options={speciesOptions} placeholder="All species" />
            <Select label="Country" value={filters.country} onChange={setCountry} options={countryOptions} placeholder="All countries" />
            <Select label="State / Province" value={filters.stateProvince} onChange={setStateProvince} options={stateOptions}
              placeholder="All states" disabled={!filters.country} hint={!filters.country ? "Choose a country first" : undefined} />
            <CheckboxGroup legend="Conservation status" options={STATUS_OPTIONS} value={filters.statuses} onChange={setStatuses} />
          </SidebarSection>

          <SidebarSection
            title={pageLoading ? "Loading…" : pageError ? "–" : `${displayedOccurrences.length} occurrences`}
            action={<Button size="small" onClick={clear}>Clear filters</Button>}
          >
            <AsyncView
              loading={pageLoading}
              loadingFallback={<SkeletonRows />}
              error={pageError}
              onRetry={retry}
              errorTitle="Couldn't load species"
              isEmpty={displayedOccurrences.length === 0}
              emptyTitle="No occurrences"
              emptyMessage="Remove a filter or change your search."
              emptyAction={<Button variant="outlined" onClick={clear}>Clear filters</Button>}
            >
              <SelectableList label="Occurrences">
                {displayedOccurrences.map((occurrence) => (
                  <SelectableListItem
                    key={occurrence.key}
                    title={occurrence.commonName ?? occurrence.scientificName}
                    subtitle={occurrence.scientificName}
                    subtitleItalic
                    thumbnail={<OccurrenceThumbnail scientificName={occurrence.scientificName} />}
                    trailing={<StatusChip code={occurrence.status} />}
                    selected={occurrence.key === selectedOccurrenceId}
                    onSelect={() => selectOccurrence(occurrence.key, occurrence.speciesId)}
                  />
                ))}
              </SelectableList>
            </AsyncView>
          </SidebarSection>
        </>
      }
    >
      {/* PLUG IN: React Leaflet map. Fills the main area. */}
      <SpeciesExplorer
        species={species}
        loading={pageLoading}
        error={pageError}
        onSelectOccurrence={selectMapOccurrence}
      />
      <MapStatusOverlay loading={pageLoading} error={pageError} isEmpty={!pageLoading && !pageError && species.length === 0} onRetry={retry} />

      <SidePanel
        open={selectedId !== null}
        onClose={() => setSelectedId(null)}
        title={selectedSpecies?.commonName ?? selectedSpecies?.scientificName ?? "Species details"}
      >
        {selectedSpecies && (
          <SpeciesProfile
            scientificName={
              selectedSpecies.scientificName
                .split(/\s+/)
                .slice(0, 2)
                .join(" ")
            }
          />
        )}
      </SidePanel>
    </AppShell>
  );
}
