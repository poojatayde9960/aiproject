import { useState } from "react";
import { useGetServiceQuery } from "../redux/apis/serviceapi";
import { classifyUserQuery } from "../services/classifyUserQuery";
import { searchNearbyPlaces } from "../services/searchNearbyPlaces";
import { motion } from "framer-motion";
import { FiSearch, FiMapPin, FiX } from "react-icons/fi";

// Helper function to fetch address for each place
async function fetchAddressForPlace(place) {
  try {
    const addressUrl = `https://nominatim.openstreetmap.org/reverse?lat=${place.lat}&lon=${place.lon}&format=json`;
    const addressRes = await fetch(addressUrl, {
      headers: { "User-Agent": "NearbyServicesApp/1.0" },
    });

    if (addressRes.ok) {
      const data = await addressRes.json();
      return data.display_name || `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
    }
    return `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
  } catch {
    return `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
  }
}

function fetchAddressesForResults(results, setNearbyServices) {
  results.forEach(async (place, index) => {
    await new Promise((r) => setTimeout(r, 1100 * index));
    const address = await fetchAddressForPlace(place);
    setNearbyServices((prev) => {
      const updated = [...prev];
      if (updated[index]) updated[index] = { ...updated[index], address };
      return updated;
    });
  });
}

const ServiceCards = () => {
  const { data } = useGetServiceQuery();
  const [nearbyServices, setNearbyServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);

  const openModal = async (service) => {
    setSelectedService(service);
    document.getElementById("service_modal").showModal();
    if (service.name) {
      setTimeout(() => performSearch(service.name), 100);
    }
  };

  const performSearch = async (query = null) => {
    const searchQuery = query || searchText;
    if (!searchQuery) return alert("Please enter a search query first!");

    setLoading(true);
    try {
      let savedCoords = localStorage.getItem("userCoordinates");
      let savedAddress = localStorage.getItem("userLocation");
      let latitude, longitude;

      if (savedCoords) {
        const coords = JSON.parse(savedCoords);
        latitude = coords.latitude;
        longitude = coords.longitude;
      } else {
        await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              latitude = pos.coords.latitude;
              longitude = pos.coords.longitude;
              const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
              );
              const data = await res.json();
              savedAddress = data.display_name || null;

              localStorage.setItem(
                "userCoordinates",
                JSON.stringify({ latitude, longitude })
              );
              if (savedAddress) localStorage.setItem("userLocation", savedAddress);
              resolve();
            },
            reject
          );
        });
      }

      const category = await classifyUserQuery(searchQuery, savedAddress);
      if (!category) {
        alert("Failed to classify your query. Please try again.");
        setLoading(false);
        return;
      }

      const results = await searchNearbyPlaces(latitude, longitude, category);
      setNearbyServices(results);
      setLoading(false);
      if (results.length > 0) fetchAddressesForResults(results, setNearbyServices);
    } catch (err) {
      alert("Something went wrong. Please check your location settings.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white py-16 px-6">
      <h2 className="text-4xl font-bold text-center text-sky-700 mb-14 tracking-tight">
        Discover Our Premium Services
      </h2>

      {/* Services Grid */}
      <motion.div
        className="flex flex-wrap justify-center gap-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {data?.result?.map((service, index) => (
          <motion.div
            key={service._id || index}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-80 bg-white/60 backdrop-blur-md rounded-3xl shadow-xl hover:shadow-2xl transition-all cursor-pointer overflow-hidden border border-white/40"
            onClick={() => openModal(service)}
          >
            <div className="relative overflow-hidden">
              <motion.img
                src={service.hero}
                alt={service.name}
                className="w-full h-48 object-cover transition-transform duration-500 hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
            <div className="p-5 text-center">
              <h3 className="text-xl font-semibold text-gray-800 mb-1">
                {service.name}
              </h3>
              <p className="text-sm text-gray-500">Tap to explore nearby</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Modal */}
      <dialog id="service_modal" className="modal">
        <div className="modal-box bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl border border-gray-200 max-w-lg">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-2xl font-bold text-sky-600">
              {selectedService?.name || "Search Nearby"}
            </h3>
            <form method="dialog">
              <button className="text-gray-400 hover:text-gray-600 transition">
                <FiX size={22} />
              </button>
            </form>
          </div>

          <p className="text-gray-500 mb-4">
            Search for nearby places related to{" "}
            <span className="font-medium text-gray-700">
              {selectedService?.name || "your query"}
            </span>
            :
          </p>

          {/* Search input */}
          <div className="flex items-center gap-2 mb-6">
            <div className="relative flex-grow">
              <FiSearch className="absolute top-3 left-3 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="e.g. hotel, cafe, mechanic..."
                className="input input-bordered w-full pl-10 rounded-xl border-gray-300 focus:border-sky-500 focus:ring-sky-300"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && performSearch()}
              />
            </div>
            <button
              onClick={() => performSearch()}
              className="btn bg-sky-600 hover:bg-sky-700 text-white px-5 rounded-xl"
            >
              Search
            </button>
          </div>

          {/* Results */}
          {loading ? (
            <p className="text-center text-gray-500 animate-pulse">
              Searching nearby...
            </p>
          ) : nearbyServices.length > 0 ? (
            <div className="space-y-3 max-h-72 overflow-y-auto custom-scrollbar pr-2">
              {nearbyServices.map((place, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.02 }}
                  className="p-3 border border-gray-200 bg-white/70 rounded-xl shadow-sm hover:shadow-md transition"
                >
                  <h4 className="font-semibold text-gray-800">
                    {place.name || "Unnamed place"}
                  </h4>
                  <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                    <FiMapPin className="text-sky-500" />{" "}
                    {place.address || `${place.lat?.toFixed(4)}, ${place.lon?.toFixed(4)}`}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center mt-4">
              No nearby places found yet.
            </p>
          )}
        </div>
      </dialog>
    </div>
  );
};

export default ServiceCards;
