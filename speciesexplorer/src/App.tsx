import { useEffect, useState } from "react";
import InteractiveMap from "./components/map/InteractiveMap";
import { getGBIFOccurrenceFetch } from "./gbif-data/services/apiGbifService";
import type { SpeciesOccurrence } from "./types/species";

function App() {
  const [occurrences, setOccurrences] = useState<SpeciesOccurrence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadOccurrences() {
      try {
        setLoading(true);
        setError(null);

        const response = await getGBIFOccurrenceFetch({
          limit: 100,
        });

        //keeps records with valid coordinates
        const mappedOccurrences: SpeciesOccurrence[] = response.results
          .filter(
            (record) =>
              typeof record.decimalLatitude === "number" &&
              typeof record.decimalLongitude === "number" &&
              Number.isFinite(record.decimalLatitude) &&
              Number.isFinite(record.decimalLongitude),
          )
          .map((record) => ({
            id: record.key,
            scientificName: record.scientificName,
            commonName: record.species || record.scientificName,
            latitude: record.decimalLatitude,
            longitude: record.decimalLongitude,
            country: record.country || record.countryCode || "Unknown",
            conservationStatus: "Not provided by GBIF",
          }));
        if (!cancelled) {
          setOccurrences(mappedOccurrences);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load GBIF observations.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadOccurrences();
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <div>
      <h1>Endangered Species Explorer</h1>
      {loading && <p>Loading species observations...</p>}
      {error && <p>Error loading observations: {error}</p>}
      {!loading && !error && (
        <>
          <p>Showing {occurrences.length} observations from GBIF.</p>
          {occurrences.length > 0 ? (
            <InteractiveMap occurrences={occurrences} />
          ) : (
            <p>No observations with coordinates were found.</p>
          )}
        </>
      )}
    </div>
  );
}
export default App;
