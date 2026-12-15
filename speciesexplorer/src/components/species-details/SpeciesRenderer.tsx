
import { useEffect, useState } from "react";

interface Species {
    id: number;
    name: string;
    preferred_common_name?: string;
    rank: string;
    iconic_taxon_name: string;
    observations_count: number;
    wikipedia_url: string;
    default_photo?: SpeciesPhoto;
    conservation_status: SpeciesStatus;
}

interface SpeciesResponse {
    total_results: number;
    results: Species[];
}

interface SpeciesPhoto {
    attribution: string;
    attribution_name: string;
    license_code: string;
    medium_url: string;
    square_url: string;
    url: string;
}

interface SpeciesStatus {
    authority: string;
    geoprivacy: string;
    status_name: string | null;
}

interface SpeciesProfileProps {
    scientificName: string;
}

function SpeciesProfile({ scientificName }: SpeciesProfileProps) {

    const [species, setSpecies] = useState<Species | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    //Species API Call
    useEffect(() => {

        if (!scientificName.trim()) {
            setSpecies(null);
            return;
        }

        setLoading(true);
        setError(null);

        fetch(`https://api.inaturalist.org/v1/taxa?q=${scientificName}&rank=species`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch species or Species unavailable.");
                }

                return response.json();
            })
            .then((data: SpeciesResponse) => {

                if (data.results.length === 0) {
                        throw new Error("No species found matching that name.");
                }

                setSpecies(data.results[0]);
            })
            .catch((error: Error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });

    }, [scientificName]);

    console.log(species);

    return (
        <div>
            {loading && <p>Loading...</p>}

            {error && <p>{error}</p>}

            {species && (
                <div>
                    <img src={species.default_photo?.medium_url} className="flex justify-start pl-4 pr-4 pt-4"></img>
                    <h1 className="flex justify-start pl-4 pt-2">{species.preferred_common_name}</h1>
                    <h2 className="flex justify-start text-gray-500 pl-4">{species.name}</h2>
                    <h3 className="flex justify-start pb-2 pl-4">About</h3>
                    <hr className="w-9/10 pl-2"/>
                    <p className="flex justify-start pt-2 pl-4"><strong>Animal Type: </strong> {species.iconic_taxon_name}</p>
                    <p className="flex justify-start pl-4"><strong>Conservation Status: </strong> {species.conservation_status?.status_name ?? "unknown"}</p>
                    <p className="flex justify-start pl-4"><strong>Observations: </strong> {species.observations_count}</p>
                    <p className="flex justify-start pl-4"><a href={species.wikipedia_url} target="_blank" rel="noopener noreferrer">Click Here For More Info!</a></p>
                </div>
            )}
        </div>
    );
}

export default SpeciesProfile;
