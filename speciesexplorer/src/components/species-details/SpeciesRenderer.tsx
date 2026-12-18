
import { useEffect, useState } from "react";
import CharityList from "./CharityList";
import noImageAvailable from "../../assets/No_Image_Available.jpg"; //Asset is from Wikimedia Commons

interface Species {
    id: number;
    name: string | null;
    preferred_common_name?: string | null;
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

    useEffect(() => {

        if (!scientificName.trim()) {
            setSpecies(null);
            return;
        }

        setLoading(true);
        setError(null);
        setSpecies(null);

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
                <div className="w-full p-4">
                    <img src={species.default_photo?.medium_url ?? noImageAvailable} className="rounded-lg w-full !sm:w-3/4 md:w-1/2 object-cover"></img>
                    <p className="text-sm">{species.default_photo?.attribution}</p>
                    <h1 className="flex justify-start pt-2">{species.preferred_common_name ?? "Common name unavailable"}</h1>
                    <h2 className="flex justify-start !text-gray-500 ">{species.name ?? "Scientific name unavailable"}</h2>
                    <br />
                    <h2 className="flex justify-start pb-1">About</h2>
                    <hr />
                    <p className="flex justify-start pt-2"><strong className="mr-1">Animal Type: </strong> {species.iconic_taxon_name}</p>
                    <p className="flex justify-start"><strong className="mr-1">Conservation Status: </strong> {species.conservation_status?.status_name ?? "unknown"}</p>
                    <p className="flex justify-start"><strong className="mr-1">Observations: </strong> {species.observations_count}</p>
                    <p className="flex justify-start"><a href={species.wikipedia_url} target="_blank" rel="noopener noreferrer">Click Here For More Info!</a></p>
                </div>
            )}

            {species && (
                <div className="w-full p-4">
                    <h2 className="flex justify-start">Related Charities (By Common Name): </h2>
                    <hr />
                    <CharityList searchTerm={species?.preferred_common_name ?? species?.name ?? "Endangered Animals"} />
                </div>   
            )}

            {species && (
                <div className="w-full p-4">
                    <h2 className="flex justify-start">Related Charities (By Scientific Type): </h2>
                    <hr />
                    <CharityList searchTerm={species?.name ?? species?.preferred_common_name ?? "Endangered Animals"} />
                </div>   
            )}

        </div>
    );
}

export default SpeciesProfile;
