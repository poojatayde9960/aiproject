
async function fetchAddressForPlace(place) {
    try {
        const addressUrl = `https://nominatim.openstreetmap.org/reverse?lat=${place.lat}&lon=${place.lon}&format=json`;

        const addressRes = await fetch(addressUrl, {
            headers: {
                'User-Agent': 'NearbyServicesApp/1.0'
            }
        });

        if (addressRes.ok) {
            const addressData = await addressRes.json();
            return addressData.display_name || `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
        } else {
            return `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
        }
    } catch (error) {
        console.error(`❌ Error fetching address for ${place.name}:`, error);
        return `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`;
    }
}

export async function searchNearbyPlaces(latitude, longitude, category) {
    try {
        const categoryMap = {
            Hotels: ["hotel", "guest_house", "motel"],
            Restaurants: ["restaurant", "fast_food", "cafe"],
            Hospitals: ["hospital", "clinic"],
            "Beauty Parlours": ["beauty", "salon", "hairdresser"],
            "Grocery Stores": ["supermarket", "grocery"],
            "Vehicle Services": ["garage", "car_repair", "mechanic"],
            Colleges: ["college", "university", "school"],
            "Medical Stores": ["pharmacy", "chemist"],
            "Hostels / PG": ["hostel", "guest_house"],
            "IT Companies": ["office", "coworking", "technology"],
            hotel: ["hotel", "guest_house", "motel"],
            hotels: ["hotel", "guest_house", "motel"],
            restaurant: ["restaurant", "fast_food", "cafe"],
            restaurants: ["restaurant", "fast_food", "cafe"],
            cafe: ["cafe", "coffee_shop", "restaurant"],
            cafes: ["cafe", "coffee_shop", "restaurant"],
            hospital: ["hospital", "clinic"],
            hospitals: ["hospital", "clinic"],
            pharmacy: ["pharmacy", "chemist"],
            pharmacies: ["pharmacy", "chemist"],
            school: ["school", "college", "university"],
            schools: ["school", "college", "university"],
            college: ["college", "university"],
            salon: ["beauty", "salon", "hairdresser"],
            salons: ["beauty", "salon", "hairdresser"],
            grocery: ["supermarket", "grocery"],
            supermarket: ["supermarket", "grocery"],
            garage: ["garage", "car_repair", "mechanic"],
            mechanic: ["garage", "car_repair", "mechanic"],
            office: ["office", "coworking"],
            atm: ["atm", "bank"],
            bank: ["bank", "atm"],
        };

        const normalizedCategory = category?.trim().toLowerCase() || "";
        console.log("🔍 Searching for category:", normalizedCategory);

        let tags = categoryMap[normalizedCategory];

        if (!tags) {
            const matchingKey = Object.keys(categoryMap).find(key =>
                key.toLowerCase() === normalizedCategory ||
                normalizedCategory.includes(key.toLowerCase()) ||
                key.toLowerCase().includes(normalizedCategory)
            );
            tags = matchingKey ? categoryMap[matchingKey] : null;
        }

        if (!tags) {
            tags = [normalizedCategory];
            console.log("⚠️ Using category as direct tag:", tags);
        } else {
            console.log("✅ Found matching tags:", tags);
        }

        const queryParts = tags.flatMap((tag) => [
            `node(around:5000,${latitude},${longitude})[amenity=${tag}];`,
            `way(around:5000,${latitude},${longitude})[amenity=${tag}];`,
            `node(around:5000,${latitude},${longitude})[shop=${tag}];`,
            `way(around:5000,${latitude},${longitude})[shop=${tag}];`,
            tag === "hotel" || tag === "guest_house" || tag === "motel"
                ? `node(around:5000,${latitude},${longitude})[tourism=${tag}];`
                : null,
            tag === "hotel" || tag === "guest_house" || tag === "motel"
                ? `way(around:5000,${latitude},${longitude})[tourism=${tag}];`
                : null,
        ].filter(Boolean));

        const query = `
      [out:json][timeout:25];
      (
        ${queryParts.join("\n")}
      );
      out center;
    `;

        const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
        console.log("🌐 Overpass API URL:", url);
        const res = await fetch(url);
        const data = await res.json();

        console.log("📦 Overpass response:", data);
        console.log("📍 Found elements:", data.elements?.length || 0);

        if (!data.elements || data.elements.length === 0) {
            console.warn("⚠️ No elements found in Overpass response");
            return [];
        }

        const resultsWithCoords = data.elements
            .filter((el) => el.lat || el.center?.lat)
            .map((el) => ({
                id: el.id,
                name: el.tags?.name || "Unnamed Place",
                type: el.tags?.amenity || el.tags?.shop || el.tags?.tourism || "unknown",
                lat: el.lat || el.center?.lat,
                lon: el.lon || el.center?.lon,
                address: null, // Will be populated below
            }));

        console.log("✅ Processed results:", resultsWithCoords.length);


        const resultsWithAddresses = resultsWithCoords.map((place) => ({
            ...place,
            address: `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`,
        }));

        console.log("✅ Returning results immediately:", resultsWithAddresses.length);
        return resultsWithAddresses;
    } catch (error) {
        console.error("Overpass fetch error:", error);
        return [];
    }
}
