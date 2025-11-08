// import React from 'react'
// import { FaBook } from 'react-icons/fa'

// const ServiceList = () => {
//     return (
//         <div className="min-h-screen  from-sky-50 to-white py-10 px-4">
//             <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-6 w-full">
//                 <h2 className="text-3xl font-semibold text-sky-600 mb-6 text-center">
//                     Most Hotels Near You
//                 </h2>

//                 <ul className="space-y-4">
//                     {/* Hotel 1 */}
//                     <li className="flex flex-col sm:flex-row sm:items-center justify-between  transition-all duration-200 p-4 rounded-xl shadow-sm gap-4">
//                         <div className="flex items-center gap-4 w-full sm:w-auto">

//                             <img
//                                 className="w-16 h-16 sm:w-14 sm:h-14 rounded-lg object-cover"
//                                 src="https://secrethouston.com/wp-content/uploads/2023/04/ninfas-1024x732.jpg"
//                                 alt="Hotel Patil"
//                             />
//                             <div>
//                                 <div className="font-semibold text-sky-800 text-base sm:text-lg">Hotel Patil</div>
//                                 <div className="text-xs sm:text-sm uppercase font-semibold text-sky-600">
//                                     Remaining Reason
//                                 </div>
//                             </div>
//                         </div>
//                         <button className="flex items-center justify-center gap-2 px-5 py-2 bg-sky-500 text-white font-medium rounded-full hover:bg-sky-600 transition-all duration-200 shadow-md w-full sm:w-auto">
//                             <FaBook size={16} />
//                             Order
//                         </button>
//                     </li>

//                     {/* Hotel 2 */}
//                     <li className="flex flex-col sm:flex-row sm:items-center justify-between  transition-all duration-200 p-4 rounded-xl shadow-sm gap-4">
//                         <div className="flex items-center gap-4 w-full sm:w-auto">

//                             <img
//                                 className="w-16 h-16 sm:w-14 sm:h-14 rounded-lg object-cover"
//                                 src="https://secrethouston.com/wp-content/uploads/2023/04/ninfas-1024x732.jpg"
//                                 alt="Hotel Kiran"
//                             />
//                             <div>
//                                 <div className="font-semibold text-sky-800 text-base sm:text-lg">Hotel Kiran</div>
//                                 <div className="text-xs sm:text-sm uppercase font-semibold text-sky-600">
//                                     Ellie Beilish
//                                 </div>
//                             </div>
//                         </div>
//                         <button className="flex items-center justify-center gap-2 px-5 py-2 bg-sky-500 text-white font-medium rounded-full hover:bg-sky-600 transition-all duration-200 shadow-md w-full sm:w-auto">
//                             <FaBook size={16} />
//                             Order
//                         </button>
//                     </li>

//                     {/* Hotel 3 */}
//                     <li className="flex flex-col sm:flex-row sm:items-center justify-between  transition-all duration-200 p-4 rounded-xl shadow-sm gap-4">
//                         <div className="flex items-center gap-4 w-full sm:w-auto">

//                             <img
//                                 className="w-16 h-16 sm:w-14 sm:h-14 rounded-lg object-cover"
//                                 src="https://secrethouston.com/wp-content/uploads/2023/04/ninfas-1024x732.jpg"
//                                 alt="Cappuccino"
//                             />
//                             <div>
//                                 <div className="font-semibold text-sky-800 text-base sm:text-lg">Cappuccino</div>
//                                 <div className="text-xs sm:text-sm uppercase font-semibold text-sky-600">
//                                     Sabrino Gardener
//                                 </div>
//                             </div>
//                         </div>
//                         <button className="flex items-center justify-center gap-2 px-5 py-2 bg-sky-500 text-white font-medium rounded-full hover:bg-sky-600 transition-all duration-200 shadow-md w-full sm:w-auto">
//                             <FaBook size={16} />
//                             Order
//                         </button>
//                     </li>
//                 </ul>
//             </div>
//         </div>
//     )
// }

// export default ServiceList
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { classifyUserQuery } from "../services/classifyUserQuery";
import { searchNearbyPlaces } from "../services/searchNearbyPlaces";

const ServiceList = () => {
    const location = useLocation();
    const queryParam = new URLSearchParams(location.search).get("query");

    const [category, setCategory] = useState("");
    const [places, setPlaces] = useState([]);
    const [coords, setCoords] = useState({ lat: null, lng: null });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const savedCoords = localStorage.getItem("userCoordinates");
        if (savedCoords) {
            const { latitude, longitude } = JSON.parse(savedCoords);
            setCoords({
                lat: latitude,
                lng: longitude,
            });
        } else {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setCoords({
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    });
                },
                (err) => console.error("Location error:", err)
            );
        }
    }, []);

    useEffect(() => {
        const getCategory = async () => {
            if (!queryParam) return;

            const savedAddress = localStorage.getItem("userLocation");

            const cat = await classifyUserQuery(queryParam, savedAddress);
            setCategory(cat);
        };
        getCategory();
    }, [queryParam]);

    useEffect(() => {
        const getPlaces = async () => {
            if (!coords.lat || !category) return;
            setLoading(true);

            try {
                const results = await searchNearbyPlaces(coords.lat, coords.lng, category);
                setPlaces(results);
            } catch (err) {
                console.error("Error fetching places:", err);
            } finally {
                setLoading(false);
            }
        };

        getPlaces();
    }, [coords, category]);

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <h2 className="text-2xl font-bold text-center mb-6 text-sky-700">
                Nearby {category || queryParam} Places
            </h2>

            {loading ? (
                <p className="text-center text-gray-500">
                    Loading nearby {category}...
                </p>
            ) : places.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {places.map((place, i) => (
                        <div
                            key={i}
                            className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-all"
                        >
                            <h3 className="font-semibold text-gray-800">
                                {place.name || "Unnamed Place"}
                            </h3>
                            <p className="text-sm text-gray-500">
                                {place.type || "No type info"}
                            </p>
                            <p className="text-xs text-gray-600 mt-2">
                                📍 {place.address || `Lat: ${place.lat.toFixed(4)}, Lng: ${place.lon.toFixed(4)}`}
                            </p>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-gray-500">
                    No nearby {category || queryParam} found.
                </p>
            )}
        </div>
    );
};

export default ServiceList;


