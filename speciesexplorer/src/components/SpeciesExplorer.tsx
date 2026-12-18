import { useEffect, useState } from "react";
import InteractiveMap from "./map/InteractiveMap";
import { getEnglishCommonName } from "../gbif-data/services/apiGbifService";
import type {
  Species,
  SpeciesOccurrence,
} from "../iNaturalist/types/species";

const commonNameOverrides: Record<string, string> = {
  "Oryctolagus cuniculus (Linnaeus, 1758)": "European Rabbit",
};

export default function SpeciesExplorer({
  species,
  onSelectOccurrence,
}: {
  species: Species[];
  onSelectOccurrence: (occurrence: SpeciesOccurrence) => void;
}) {
  const [occurrences, setOccurrences] = useState<SpeciesOccurrence[]>([]);
  const [selectedOccurrence, setSelectedOccurrence] =
    useState<SpeciesOccurrence | null>(null);

  const handleSelectOccurrence = async (occurrence: SpeciesOccurrence) => {
    onSelectOccurrence(occurrence);
    const overrideName = commonNameOverrides[occurrence.scientificName];
    if (overrideName) {
      setSelectedOccurrence({
        ...occurrence,
        commonName: overrideName,
      });
      return;
    }
    setSelectedOccurrence(occurrence);
    if (!occurrence.taxonKey) return;
    try {
      const commonName = await getEnglishCommonName(occurrence.taxonKey);
      if (commonName) {
        setSelectedOccurrence((current) =>
          current?.id === occurrence.id ? { ...current, commonName } : current,
        );
      }
    } catch (error) {
      console.error("Unable to retrieve common name:", error);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function loadOccurrences() {
      try {
        const response = species.flatMap((item) =>
          item.occurrences.map((occurrence) => ({
            ...occurrence,
            speciesId: item.id,
          })),
        );

        //keeps records with valid coordinates
        const mappedOccurrences: SpeciesOccurrence[] = response
          .filter(
            (record) =>
              typeof record.lat === "number" &&
              typeof record.lon === "number" &&
              Number.isFinite(record.lat) &&
              Number.isFinite(record.lon),
          )
          .map((record) => ({
            id: Number(record.key),
            speciesId: record.speciesId,
            taxonKey: Number(record.speciesId),
            scientificName: record.scientificName,
            commonName: record.commonName ?? record.scientificName,
            latitude: record.lat,
            longitude: record.lon,
            country: record.country ?? "Unknown",
            conservationStatus: record.status,
          }));
        if (!cancelled) {
          setOccurrences(mappedOccurrences);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Unable to load GBIF observations:", err);
        }
      }
    }
    loadOccurrences();
    return () => {
      cancelled = true;
    };
  }, [species]);

  return (
    <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
          <InteractiveMap
            occurrences={occurrences}
            selectedOccurrence={selectedOccurrence}
            onSelectOccurrence={handleSelectOccurrence}
          />
    </div>
  );
}
