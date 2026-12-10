
import { useEffect, useState } from "react";

//TO DO: figure out a way to store this better, it changes every day :/
const API_TOKEN = "";

interface Species {
    id: number;
    name: string;
    preferred_common_name?: string;
    rank: string;
    observations_count: number;
}

interface SpeciesResponse {
    total_results: number;
    results: Species[];
}

function SpeciesProfile() {

    const [species, setSpecies] = useState<Species | null>(null);
    const [scientificName, setScientificName] = useState("Panthera leo");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {

        if (!scientificName.trim()) {
            setSpecies(null);
            return;
        }

        setLoading(true);
        setError(null);

        fetch(`https://api.inaturalist.org/v1/taxa?q=${scientificName}&rank=species`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${API_TOKEN}`,
                "Content-Type": "application/json"
            }
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch species");
                }

                return response.json();
            })
            .then((data: SpeciesResponse) => {
                setSpecies(data.results[0] ?? null);
            })
            .catch((error: Error) => {
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });

    }, [scientificName]);

    return (
        <div>
            {loading && <p>Loading...</p>}

            {error && <p>{error}</p>}

            {species && (
                <div>
                    <h2>{species.name}</h2>
                    <p>{species.preferred_common_name}</p>
                    <p>Rank: {species.rank}</p>
                    <p>Observations: {species.observations_count}</p>
                </div>
            )}
        </div>
    );
}

export default SpeciesProfile;
