export async function classifyUserQuery(userQuery, locationAddress = null) {
  try {
    console.log("🔑 GROQ KEY:", import.meta.env.VITE_GROQ_API_KEY);


    const fullQuery = locationAddress
      ? `${locationAddress}, ${userQuery}`
      : userQuery;

    console.log("📍 Full query with location:", fullQuery);

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful AI that classifies user requests into short category names. Return ONLY one of these single words (lowercase): hotel, restaurant, cafe, hospital, pharmacy, school, college, salon, grocery, supermarket, garage, mechanic, office, atm, bank. Focus on extracting the service/place type from the query, completely ignoring any location information. Examples: 'cafe near me' -> 'cafe', 'find restaurants' -> 'restaurant', 'hospital nearby' -> 'hospital'.",
            },
            {
              role: "user",
              content: fullQuery,
            },
          ],
          temperature: 0.2,
        }),
      }
    );

    const data = await response.json();
    console.log("🧩 Groq classification response:", data);

    if (!response.ok) {
      console.error("❌ Groq API Error:", data);
      return null;
    }

    const category = data?.choices?.[0]?.message?.content
      ?.trim()
      ?.toLowerCase();
    console.log("✅ Classified category:", category);
    return category;
  } catch (error) {
    console.error("❌ classifyUserQuery Error:", error);
    return null;
  }
}
