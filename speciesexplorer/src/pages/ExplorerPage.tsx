import { useEffect, useMemo, useState } from "react";
import { Button } from "@mui/material";
import {
  AppShell, TopBar, SidebarSection, TextInput, Select, CheckboxGroup, AsyncView, SkeletonRows,
  SelectableList, SelectableListItem, StatusChip, SidePanel, MapStatusOverlay, Skeleton,
} from "../index";
import { COUNTRY_OPTIONS, STATE_OPTIONS, STATUS_OPTIONS } from "../constants";
import { useExplorerFilters } from "../hooks/useExplorerFilters";
import { useSpecies } from "../hooks/useSpecies";
import { useSpeciesDetails } from "../hooks/useSpeciesDetails";
import { SpeciesMap } from "../components/species/SpeciesMap";
import { SpeciesDetails } from "../components/species/SpeciesDetails";

/**
 * Main interaction page. It owns three things:
 *  1. filters   (useExplorerFilters)
 *  2. data      (useSpecies: one result feeds both the list and the map)
 *  3. selection (selectedId: set by a list row OR a map marker, cleared by the panel's close button)
 * Specialised parts (map, details) are separate components; services/hooks are where the APIs plug in.
 */
export default function ExplorerPage() {
  const { filters, setSearch, setCountry, setStateProvince, setStatuses, clear } = useExplorerFilters();
  const { species, loading, error, retry } = useSpecies(filters);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false); // mobile filters sheet

  const selectedSpecies = useMemo(() => species.find((s) => s.id === selectedId) ?? null, [species, selectedId]);
  const { details, loading: detailsLoading, error: detailsError, retry: retryDetails } = useSpeciesDetails(selectedSpecies);

  // If filters remove the selected species, close the panel.
  useEffect(() => {
    if (!loading && selectedId && !selectedSpecies) setSelectedId(null);
  }, [loading, selectedId, selectedSpecies]);

  const stateOptions = STATE_OPTIONS[filters.country] ?? [];
  const select = (id: string) => { setSelectedId(id); setFiltersOpen(false); };

  return (
    <AppShell
      sidebarOpen={filtersOpen}
      onSidebarOpenChange={setFiltersOpen}
      topBar={<TopBar appName="Species Explorer" navItems={[{ to: "/", label: "Explorer" }]} />}
      sidebar={
        <>
          <SidebarSection>
            <TextInput label="Search species" hideLabel clearable placeholder="Search species" value={filters.search} onChange={setSearch} />
            <Select label="Country" value={filters.country} onChange={setCountry} options={COUNTRY_OPTIONS} placeholder="All countries" />
            <Select label="State / Province" value={filters.stateProvince} onChange={setStateProvince} options={stateOptions}
              placeholder="All states" disabled={!filters.country} hint={!filters.country ? "Choose a country first" : undefined} />
            <CheckboxGroup legend="Conservation status" options={STATUS_OPTIONS} value={filters.statuses} onChange={setStatuses} />
          </SidebarSection>

          <SidebarSection
            title={loading ? "Loading…" : error ? "–" : `${species.length} species`}
            action={<Button size="small" onClick={clear}>Clear filters</Button>}
          >
            <AsyncView
              loading={loading}
              loadingFallback={<SkeletonRows />}
              error={error}
              onRetry={retry}
              errorTitle="Couldn't load species"
              isEmpty={species.length === 0}
              emptyTitle="No species match your filters"
              emptyMessage="Remove a filter or change your search."
              emptyAction={<Button variant="outlined" onClick={clear}>Clear filters</Button>}
            >
              <SelectableList label="Species">
                {species.map((s) => (
                  <SelectableListItem
                    key={s.id}
                    title={s.commonName ?? s.scientificName}
                    subtitle={s.scientificName}
                    subtitleItalic
                    // TODO: thumbnail={<img src=... alt="" />}
                    trailing={<StatusChip code={s.status} />}
                    selected={s.id === selectedId}
                    onSelect={() => select(s.id)}
                  />
                ))}
              </SelectableList>
            </AsyncView>
          </SidebarSection>
        </>
      }
    >
      {/* PLUG IN: React Leaflet map. Fills the main area. */}
      <SpeciesMap species={species} selectedSpeciesId={selectedId} onSelectSpecies={select} />
      <MapStatusOverlay loading={loading} error={error} isEmpty={!loading && !error && species.length === 0} onRetry={retry} />

      <SidePanel
        open={selectedId !== null}
        onClose={() => setSelectedId(null)}
        title={selectedSpecies?.commonName ?? selectedSpecies?.scientificName ?? "Species details"}
      >
        <AsyncView
          loading={detailsLoading || (!details && !detailsError)}
          loadingFallback={<><Skeleton height={200} /><Skeleton width="60%" height={28} /><Skeleton height={14} /><Skeleton height={14} /></>}
          error={detailsError}
          onRetry={retryDetails}
          errorTitle="Species details are unavailable right now"
        >
          {details && <SpeciesDetails data={details} />}
        </AsyncView>
      </SidePanel>
    </AppShell>
  );
}
