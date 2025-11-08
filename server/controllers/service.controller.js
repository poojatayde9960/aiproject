// const asyncHandler = require("express-async-handler");
// const { upload } = require("../utils/uplod");
// const Services = require("../models/Services");
// const { checkEmpty } = require("../utils/checkEmpty");
// const cloudinary = require("../utils/cloudinary.config");
// const OpenAI = require("openai");
// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// // Express handler for searching nearby services
// exports.searchNearbyServices = async (req, res) => {
//     try {
//         const { query } = req.body; // Taking query from the request body

//         // Validating if the query exists
//         if (!query) {
//             return res.status(400).json({ message: "Query parameter is required!" });
//         }

//         // OpenAI API call for searching service-related places
//         const aiResponse = await openai.completions.create({
//             model: "text-davinci-003",  // Or whichever model you're using
//             prompt: `Find nearby places for service: ${query}`,
//             max_tokens: 150
//         });

//         // Extracting the results
//         const places = aiResponse.choices[0].text.trim();  // AI returns the response as text

//         // Sending the AI response to the frontend
//         res.json({ data: places });
//     } catch (error) {
//         console.error("AI Search Error:", error);
//         res.status(500).json({ message: "Server Error", error: error.message });
//     }
// };

// exports.addServices = asyncHandler(async (req, res) => {
//     // multer upload wrapper
//     upload(req, res, async function (err) {
//         if (err) {
//             console.error("Multer Error:", err);
//             return res.status(400).json({ message: "Multer Error", err });
//         }

//         try {
//             const { name } = req.body;
//             const { isError, error } = checkEmpty({ name });
//             if (isError) {
//                 return res.status(400).json({ message: "All Fields Required", error });
//             }

//             let hero;
//             if (req.file) {
//                 // try/catch for cloudinary upload
//                 try {
//                     const { secure_url } = await cloudinary.uploader.upload(req.file.path);
//                     hero = secure_url;
//                     console.log("✅ Image uploaded to Cloudinary, URL:", hero);
//                 } catch (cloudErr) {
//                     console.error("Cloudinary Upload Error:", cloudErr);
//                     return res.status(500).json({ message: "Cloudinary Upload Failed", cloudErr });
//                 }
//             }

//             const result = await Services.create({
//                 name,
//                 hero
//             });

//             return res.json({ message: "Service added successfully", result });
//         } catch (dbErr) {
//             console.error("Database Error:", dbErr);
//             return res.status(500).json({ message: "Server Error", dbErr });
//         }
//     });
// });
// exports.getService = asyncHandler(async (req, res) => {
//     try {
//         const result = await Services.find();
//         res.json({ message: "Services Fetch Success", result });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ message: "Internal Server Error", error: error.message });
//     }
// });

// import "dotenv/config";
// const fetch = require("node-fetch");
const asyncHandler = require("express-async-handler");
const { upload } = require("../utils/uplod");
const Services = require("../models/Services");
const { checkEmpty } = require("../utils/checkEmpty");
const cloudinary = require("../utils/cloudinary.config");

const categoryMap = {
  hotel: ["hotel", "guest_house", "motel"],
  restaurant: ["restaurant", "fast_food", "cafe"],
  hospital: ["hospital", "clinic"],
  atm: ["atm", "bank"],
  school: ["school", "college", "university"],
  pharmacy: ["pharmacy", "chemist"],
  salon: ["beauty", "salon", "hairdresser"],
  grocery: ["supermarket", "grocery"],
  garage: ["garage", "car_repair", "mechanic"],
  office: ["office", "coworking", "technology"],
};

exports.searchNearbyPlaces = async (req, res) => {
  const { query, latitude, longitude } = req.body;

  if (!query || !latitude || !longitude)
    return res.status(400).json({ error: "Query and location are required" });

  try {
    // 1️⃣ Classify user query using Groq
    const classifyRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful AI that classifies user requests into short category names like 'hotel', 'restaurant', 'hospital', 'atm', 'school', etc.",
            },
            { role: "user", content: query },
          ],
          temperature: 0.2,
        }),
      }
    );

    const classifyData = await classifyRes.json();
    const category =
      classifyData?.choices?.[0]?.message?.content?.trim()?.toLowerCase() ||
      query.toLowerCase();

    // 2️⃣ Map to Overpass tags
    const tags = categoryMap[category] || [category];

    // 3️⃣ Build Overpass QL query
    const queryParts = tags
      .map(
        (tag) => `
      node(around:5000,${latitude},${longitude})[amenity=${tag}];
      way(around:5000,${latitude},${longitude})[amenity=${tag}];
      node(around:5000,${latitude},${longitude})[shop=${tag}];
      way(around:5000,${latitude},${longitude})[shop=${tag}];
    `
      )
      .join("\n");

    const overpassQuery = `
      [out:json][timeout:25];
      (
        ${queryParts}
      );
      out center;
    `;

    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(
      overpassQuery
    )}`;

    const overpassRes = await fetch(url);
    const overpassData = await overpassRes.json();

    // 4️⃣ Format result
    const results = overpassData.elements.map((el) => ({
      id: el.id,
      name: el.tags?.name || category,
      type: el.tags?.amenity || el.tags?.shop || "unknown",
      lat: el.lat || el.center?.lat,
      lon: el.lon || el.center?.lon,
    }));

    res.json({ category, results });
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.addServices = asyncHandler(async (req, res) => {
  upload(req, res, async function (err) {
    if (err) {
      console.error("Multer Error:", err);
      return res.status(400).json({ message: "File Upload Error", err });
    }

    try {
      const { name } = req.body;
      const { isError, error } = checkEmpty({ name });

      if (isError) {
        return res.status(400).json({ message: "All Fields Required", error });
      }

      let hero = req.file
        ? (await cloudinary.uploader.upload(req.file.path)).secure_url
        : "default-image-url";

      const result = await Services.create({ name, hero });

      res.json({ message: "Service added successfully", result });
    } catch (dbErr) {
      console.error("Database Error:", dbErr);
      res.status(500).json({ message: "Server Error", dbErr });
    }
  });
});

exports.getService = asyncHandler(async (req, res) => {
  try {
    const result = await Services.find();
    res.json({ message: "Services Fetch Success", result });
  } catch (error) {
    console.error("Database Error:", error);
    res
      .status(500)
      .json({ message: "Internal Server Error", error: error.message });
  }
});
exports.deleteService = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Services.findById(id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    await Services.findByIdAndDelete(id);

    res.json({ message: "Service deleted successfully", id });
  } catch (error) {
    console.error("Delete Error:", error);
    res
      .status(500)
      .json({ message: "Error deleting service", error: error.message });
  }
});


