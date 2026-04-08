export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { city, temperature, condition, aqi, question } = req.body;

  const prompt = `
You are a smart travel assistant. 
The user wants to visit ${city}.

Current weather conditions in ${city}:
- Temperature: ${temperature}
- Condition: ${condition}
- Air Quality Index: ${aqi} out of 5 (1=Good, 5=Very Poor)

User's question: ${question}

Give a helpful, practical travel response. 
Consider the weather and air quality in your advice.
Keep your response concise and well structured.
Use simple formatting with sections.
  `;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );

    const data = await geminiRes.json();

    if (!data.candidates || data.candidates.length === 0) {
      return res.status(500).json({
        error: "No candidates from Gemini",
        raw: data,
      });
    }

    const text = data.candidates[0].content.parts[0].text;
    return res.status(200).json({ result: text });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
