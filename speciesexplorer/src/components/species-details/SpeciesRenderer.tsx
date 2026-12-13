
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
    parent_id?: number | null;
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

interface ParentTaxon {
    id: number;
    name: string;
}

interface ParentResponse {
    results: ParentTaxon[];
}

function SpeciesProfile({ scientificName }: SpeciesProfileProps) {

    const [species, setSpecies] = useState<Species | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [parentTaxon, setParentTaxon] = useState<ParentTaxon | null>(null);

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

    //Species's Parent API Call
    useEffect(() => {

        if (!species?.parent_id) {
            setParentTaxon(null);
            return;
        }

        fetch(`https://api.inaturalist.org/v1/taxa/${species.parent_id}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch parent taxon");
                }

                return response.json();
            })
            .then((data: ParentResponse) => {
                setParentTaxon(data.results[0] ?? null);
            })
            .catch(error => {
                console.error(error);
                setParentTaxon(null);
            });

    }, [species?.parent_id]);

    console.log(species);

    return (
        <div>
            {loading && <p>Loading...</p>}

            {error && <p>{error}</p>}

            {species && (
                <div>
                    <h1>{species.preferred_common_name}</h1>
                    <h2>{species.name}</h2>
                    <img src={species.default_photo?.medium_url}></img>
                    <p>Animal Type: {species.iconic_taxon_name}</p>
                    <p>Rank: {species.rank}</p>
                    <p>Conservation Status: {species.conservation_status?.status_name ?? "unknown"}</p>
                    <p>Observations: {species.observations_count}</p>
                    <p>For More Info: <a href={species.wikipedia_url} target="_blank" rel="noopener noreferrer">{species.wikipedia_url}</a></p>
                </div>
            )}

            {parentTaxon && (<p>Parent Taxon: {parentTaxon.name}</p>
)}
        </div>
    );
}

export default SpeciesProfile;
