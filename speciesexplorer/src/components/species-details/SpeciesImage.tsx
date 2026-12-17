import { useEffect, useState } from "react";

interface SpeciesImageProps {
  scientificName: string;
}

interface INaturalistResponse {
  results: {
    name: string;
    default_photo?: {
      medium_url: string;
    };
  }[];
}

function SpeciesImage({ scientificName }: SpeciesImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!scientificName.trim()) {
      setImageUrl(null);
      return;
    }

    setLoading(true);

    const searchName = scientificName.replace(/\s+\([^)]*\)\s*$/, "");

    fetch(
      `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(searchName)}&rank=species&per_page=10`,
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to retrieve species image.");
        }
        return response.json();
      })
      .then((data: INaturalistResponse) => {
        const matchingSpecies = data.results.find(
          (species) => species.default_photo?.medium_url,
        );

        setImageUrl(matchingSpecies?.default_photo?.medium_url ?? null);
      })
      .catch((error) => {
        console.error("iNaturalist image error:", error);
        setImageUrl(null);
      })
      .finally(() => setLoading(false));
  }, [scientificName]);

  if (loading) return <p>Loading image...</p>;

  if (!imageUrl) return <p>No species image available.</p>;

  return <img src={imageUrl} alt={scientificName} className="species-image" />;
}

export default SpeciesImage;
