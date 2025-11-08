import React, { useEffect, useState } from "react";

const NearbyServices = () => {
    const [userLocation, setUserLocation] = useState(null);
    const [readableLocation, setReadableLocation] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const coords = {
                    lat: pos.coords.latitude,
                    lon: pos.coords.longitude,
                };
                setUserLocation(coords);
                await getReadableAddress(coords.lat, coords.lon);
            },
            (err) => console.error("❌ Location error:", err)
        );
    }, []);


    const getReadableAddress = async (lat, lon) => {
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
            );
            const data = await res.json();
            setReadableLocation(data.display_name || "Unknown location");
        } catch (err) {
            console.error("❌ Nominatim error:", err);
        }
    };


    const handleSearch = async () => {
        if (!searchQuery || !userLocation) return;
        setLoading(true);
        try {
            const apiKey = import.meta.env.VITE_GEOAPIFY_KEY; //Geoapify API key
            const { lat, lon } = userLocation;

            const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(
                searchQuery
            )}&filter=circle:${lon},${lat},3000&bias=proximity:${lon},${lat}&limit=10&apiKey=${apiKey}`;

            const res = await fetch(url);
            const data = await res.json();

            setResults(data.features || []);
            setLoading(false);
        } catch (err) {
            console.error("❌ Geoapify error:", err);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
                <h2 className="text-2xl font-semibold text-center mb-2">
                    🔍 Find Nearby Services
                </h2>
                <p className="text-sm text-gray-500 text-center mb-4">
                    {readableLocation
                        ? `📍 Your location: ${readableLocation}`
                        : "Detecting location..."}
                </p>

                <div className="flex gap-2 mb-4">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="e.g. salon, hospital, cafe"
                        className="flex-1 border rounded-lg px-3 py-2 outline-none"
                    />
                    <button
                        onClick={handleSearch}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Search
                    </button>
                </div>

                {loading ? (
                    <p className="text-center text-gray-500">Searching nearby...</p>
                ) : results.length > 0 ? (
                    <ul className="space-y-3">
                        {results.map((place, i) => (
                            <li
                                key={i}
                                className="border p-3 rounded-xl hover:shadow-md transition"
                            >
                                <p className="font-semibold">
                                    {place.properties.name || "Unnamed place"}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {place.properties.address_line2 ||
                                        place.properties.formatted ||
                                        "No address"}
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    !loading &&
                    searchQuery && (
                        <p className="text-center text-gray-400">No results found</p>
                    )
                )}
            </div>
        </div>
    );
};

export default NearbyServices;
