import { useEffect, useState } from "react";

const apikey = import.meta.env.VITE_EVERYORG_CHARITY_KEY; 

interface CharityListProps {
    searchTerm: string;
}

interface CharityResponse {
    nonprofits: CharityResults[];
}

interface CharityResults {
    name: string;
    description: string;
    websiteUrl: string;
    logoUrl: string;
}

function CharityList({ searchTerm }: CharityListProps) {

    const [charities, setCharities] = useState<CharityResults[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        setError(null);

        fetch(`https://partners.every.org/v0.2/search/${searchTerm}?apiKey=${apikey}&take=3&causes=conservation,environment,animals`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch charities.");
                }

                return response.json();
            })
            .then((data: CharityResponse) => {
                setCharities(data.nonprofits);
            })
            .catch((err) => {
                setError(err.message);
            })
            .finally(() => {
                setLoading(false);
            });

    }, [searchTerm]);

    if (loading) return <p>Loading charities...</p>;

    if (error) return <p>{error}</p>;

    if (charities.length === 0) {
        return <p>No charities found.</p>;
    }

    return (
        <div className="w-full pt-2">

            {loading && <p>Loading...</p>}

            {error && <p>{error}</p>}

            {charities.map((charity) => (
                <div key={charity.name}>
                    <h2 className="flex justify-start">{charity.name}</h2>
                    <p className="flex justify-start text-left pb-2 !line-clamp-3">{charity.description}</p>
                    <a href={charity.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex justify-start">Visit Website: {charity.websiteUrl ?? "Website Link Unavailable via Every.org Charity API"}</a>
                    <br />
                </div>
            ))}
        </div>
    );
}

export default CharityList;